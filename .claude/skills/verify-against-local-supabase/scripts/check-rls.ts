// Signs in as both seeded families with the browser (publishable) key and
// proves each one sees only its own rows. Run after `npm run db:seed`:
//   npx tsx .claude/skills/verify-against-local-supabase/scripts/check-rls.ts
import { execFileSync } from 'node:child_process'
import { parseEnv } from 'node:util'
import { createClient } from '@supabase/supabase-js'

const url = 'http://127.0.0.1:54321'
const password = 'Homeroom-local-42!'
const families = ['river@example.test', 'forest@example.test']
const tables = ['students', 'assignments', 'assignment_links'] as const

const env = parseEnv(execFileSync('npx', ['--yes', 'supabase@3.6.0', 'status', '-o', 'env'], {
  encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'],
}))
const key = env.PUBLISHABLE_KEY || env.ANON_KEY
if (env.API_URL !== url || !key) throw new Error('Expected the local Homeroom API at ' + url)

type Seen = { parentId: string, ids: Record<string, string[]> }
let failed = false
const check = (ok: boolean, message: string) => {
  console.log((ok ? 'ok:   ' : 'FAIL: ') + message)
  if (!ok) failed = true
}

async function asFamily(email: string): Promise<Seen> {
  const db = createClient(url, key!, { auth: { persistSession: false, autoRefreshToken: false } })
  const { data, error } = await db.auth.signInWithPassword({ email, password })
  if (error) throw new Error(`Sign-in failed for ${email} (run npm run db:seed first): ${error.message}`)
  const ids: Record<string, string[]> = {}
  for (const table of tables) {
    const { data: rows } = await db.from(table).select('id, parent_id').throwOnError()
    ids[table] = rows.map((r) => r.id)
    check(rows.every((r) => r.parent_id === data.user.id), `${email} sees only own ${table} (${rows.length} rows)`)
  }
  check(ids.students.length >= 2 && ids.assignments.length >= 6, `${email} sees its seeded students and assignments`)
  return { parentId: data.user.id, ids }
}

async function main() {
  const [a, b] = [await asFamily(families[0]), await asFamily(families[1])]
  for (const table of tables) {
    const overlap = a.ids[table].filter((id) => b.ids[table].includes(id))
    check(overlap.length === 0, `no ${table} visible to both families`)
  }
  // Directly ask for the other family's student by id: RLS must return nothing.
  const db = createClient(url, key!, { auth: { persistSession: false, autoRefreshToken: false } })
  await db.auth.signInWithPassword({ email: families[0], password })
  const { data: leaked } = await db.from('students').select('id').in('id', b.ids.students).throwOnError()
  check(leaked.length === 0, `${families[0]} cannot fetch ${families[1]}'s students by id`)
  const { error: insertError } = await db.from('students').insert({ name: 'RLS probe', parent_id: b.parentId })
  check(Boolean(insertError), `${families[0]} cannot insert a student into ${families[1]}'s family`)
  process.exitCode = failed ? 1 : 0
}

main().catch((error) => {
  console.error('RLS check failed to run:', error.message)
  process.exitCode = 1
})
