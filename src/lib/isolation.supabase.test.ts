// Family isolation against the local Supabase database (`npm run test:supabase`).
// Family A and a signed-out visitor try to reach family B's rows with the
// browser key. The admin client only sets rows up and reads them back.
import type { SupabaseClient } from '@supabase/supabase-js'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { admin, createFamily, deleteFamilies, deleteStaleFamilies, queryDatabase, signedOutClient, type Family } from './supabaseTestFamilies'

const marker = 'isolation-test'

/** Every table, with a harmless change to try on it. A new table must be added here. */
const TABLES: Record<string, Record<string, unknown>> = {
  students: { name: 'Changed' },
  assignments: { title: 'Changed' },
  assignment_links: { label: 'Changed' },
  ai_conversations: { title: 'Changed' },
  ai_messages: { content: 'Changed' },
  parent_locks: { failed_attempts: 4 },
}
const tables = Object.keys(TABLES)
/** The browser can't read the PIN table at all, not even its own row. */
const readableTables = tables.filter((table) => table !== 'parent_locks')

let familyA: Family
let familyB: Family

/** Give a family one row in every table. */
async function fill(family: Family) {
  const add = async (table: string, row: object) => {
    const { data } = await admin.from(table).insert({ parent_id: family.id, ...row }).select('id').single().throwOnError()
    return data.id as string
  }
  const student_id = await add('students', { name: 'Maya' })
  const assignment_id = await add('assignments', { student_id, title: 'Fractions' })
  await add('assignment_links', { assignment_id, url: 'https://example.com/' })
  const conversation_id = await add('ai_conversations', { title: 'Our plan' })
  await add('ai_messages', { conversation_id, role: 'user', content: 'Plan fractions' })
  await family.client.rpc('set_parent_pin', { new_pin: '2468' }).throwOnError()
}

/** A family's rows exactly as stored. */
async function stored(table: string, family: Family) {
  const { data } = await admin.from(table).select('*').eq('parent_id', family.id).throwOnError()
  return data as Array<Record<string, unknown>>
}

/** A copy of a family's row that would be valid if it were allowed. */
async function copyOfRow(table: string, family: Family) {
  const [row] = await stored(table, family)
  return 'id' in row ? { ...row, id: crypto.randomUUID() } : row
}

beforeAll(async () => {
  await deleteStaleFamilies(marker)
  familyA = await createFamily(marker, 'a')
  familyB = await createFamily(marker, 'b')
  await fill(familyA)
  await fill(familyB)
})

afterAll(async () => {
  await deleteFamilies(familyA, familyB)
})

describe('every table is protected (local Supabase)', () => {
  it('has no table or view missing from this test', async () => {
    const found = await queryDatabase(
      "select relname from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r', 'p', 'v', 'm', 'f')",
    )
    expect(found.sort()).toEqual([...tables].sort())
  })

  it('has row-level security on every table', async () => {
    const unprotected = await queryDatabase(
      "select relname from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r', 'p') and not relrowsecurity",
    )
    expect(unprotected).toEqual([])
  })

  // Without this, the tests below could pass because nobody can see anything.
  it.each(readableTables)('lets a family see its own %s, and only its own', async (table) => {
    const { data } = await familyA.client.from(table).select('parent_id').throwOnError()
    expect(data).toEqual([{ parent_id: familyA.id }])
  })

  it('hides the PIN table even from its own family', async () => {
    const { data, error } = await familyA.client.from('parent_locks').select('*')
    expect(error).not.toBeNull()
    expect(data).toBeNull()
  })
})

describe.each([
  ['another family', () => familyA.client],
  ['a signed-out visitor', () => signedOutClient()],
])('%s (local Supabase)', (_who, connect) => {
  let intruder: SupabaseClient
  beforeAll(() => {
    intruder = connect()
  })

  it.each(tables)("can't read %s", async (table) => {
    const { data } = await intruder.from(table).select('*').eq('parent_id', familyB.id)
    expect(data ?? []).toEqual([])
  })

  it.each(tables)("can't change %s", async (table) => {
    const before = await stored(table, familyB)
    expect(before).toHaveLength(1)
    await intruder.from(table).update(TABLES[table]).eq('parent_id', familyB.id)
    expect(await stored(table, familyB)).toEqual(before)
  })

  it.each(tables)("can't delete %s", async (table) => {
    const before = await stored(table, familyB)
    expect(before).toHaveLength(1)
    await intruder.from(table).delete().eq('parent_id', familyB.id)
    expect(await stored(table, familyB)).toEqual(before)
  })

  it.each(tables)("can't add to %s", async (table) => {
    const before = await stored(table, familyB)
    const { error } = await intruder.from(table).insert(await copyOfRow(table, familyB))
    expect(error?.code).toBe('42501') // refused by permissions, not by a mistake in the row
    expect(await stored(table, familyB)).toEqual(before)
  })
})

describe('a family with its own rows (local Supabase)', () => {
  it.each(readableTables)("can't hand its %s to another family", async (table) => {
    const [own] = await stored(table, familyA)
    const { error } = await familyA.client.from(table).update({ parent_id: familyB.id }).eq('id', own.id as string)
    expect(error?.code).toBe('42501')
    expect(await stored(table, familyA)).toEqual([own])
  })

  it.each([
    ['assignments', 'student_id'],
    ['assignment_links', 'assignment_id'],
    ['ai_messages', 'conversation_id'],
  ])("can't attach its %s to another family's %s", async (table, column) => {
    const [theirs] = await stored(table, familyB)
    const own = await copyOfRow(table, familyA)
    const { error } = await familyA.client.from(table).insert({ ...own, [column]: theirs[column] })
    expect(error?.code).toBe('23503') // foreign key: the parent row belongs to another family
  })
})
