// Parent PIN lockout against the local Supabase database (`npm run test:supabase`).
// Demo mode has no lockout, so this is the only test that exercises it.
//
// Every PIN call goes through `pinApi` from ./pin, signed in as a throwaway
// family with the browser (publishable) key, exactly as the app does. The admin
// client is only used to create and delete those families, read the lock row
// the browser cannot see, and move the lock back in time instead of waiting.
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PinApi } from './pin'

const current = vi.hoisted(() => ({ client: null as SupabaseClient | null }))
vi.mock('./supabase', () => ({
  get supabase() {
    return current.client
  },
}))

const url = import.meta.env.LOCAL_SUPABASE_URL as string
const publishableKey = import.meta.env.LOCAL_SUPABASE_PUBLISHABLE_KEY as string
const serviceRoleKey = import.meta.env.LOCAL_SUPABASE_SERVICE_ROLE_KEY as string

const marker = 'pin-lockout-test'
const PIN = '2468'
const WRONG = '1357'
const LOCK_MS = 5 * 60 * 1000
const noSession = { auth: { persistSession: false, autoRefreshToken: false } }

const admin = createClient(url, serviceRoleKey, noSession)

type Family = { id: string; client: SupabaseClient }
let familyA: Family
let familyB: Family
let pinApi: PinApi

/** Run PIN calls as one family, the way its browser would. */
async function as<T>(family: Family, fn: () => Promise<T>): Promise<T> {
  current.client = family.client
  return fn()
}

async function createFamily(label: string): Promise<Family> {
  const email = `${marker}-${label}-${crypto.randomUUID().slice(0, 8)}@example.test`
  const password = crypto.randomUUID()
  const { data, error } = await admin.auth.admin.createUser({
    email, password, email_confirm: true, app_metadata: { homeroom_test: marker },
  })
  if (error) throw error
  const client = createClient(url, publishableKey, noSession)
  const { error: signInError } = await client.auth.signInWithPassword({ email, password })
  if (signInError) throw signInError
  return { id: data.user.id, client }
}

/** Remove families left behind by an earlier run that crashed before cleanup. */
async function deleteStaleFamilies() {
  const { data, error } = await admin.auth.admin.listUsers({ perPage: 1000 })
  if (error) throw error
  const anHourAgo = Date.now() - 60 * 60 * 1000
  for (const user of data.users) {
    if (user.app_metadata.homeroom_test === marker && new Date(user.created_at).getTime() < anHourAgo) {
      await admin.auth.admin.deleteUser(user.id)
    }
  }
}

async function lockRow(family: Family) {
  const { data } = await admin
    .from('parent_locks')
    .select('failed_attempts, locked_until')
    .eq('parent_id', family.id)
    .single()
    .throwOnError()
  return data as { failed_attempts: number; locked_until: string | null }
}

/** Pretend `ms` milliseconds have passed since the lock started. */
async function rewindLock(family: Family, ms: number) {
  const { locked_until } = await lockRow(family)
  expect(locked_until).not.toBeNull()
  const rewound = new Date(new Date(locked_until!).getTime() - ms).toISOString()
  await admin.from('parent_locks').update({ locked_until: rewound }).eq('parent_id', family.id).throwOnError()
}

async function wrongTries(family: Family, count: number) {
  const results = []
  for (let i = 0; i < count; i++) results.push(await as(family, () => pinApi.verify(WRONG)))
  return results
}

beforeAll(async () => {
  await deleteStaleFamilies()
  familyA = await createFamily('a')
  familyB = await createFamily('b')
  current.client = familyA.client
  // pin.ts picks the Supabase implementation at import, so import it once a client exists.
  ;({ pinApi } = await import('./pin'))
})

afterAll(async () => {
  // Deleting the account cascades to its parent_locks row.
  for (const family of [familyA, familyB]) {
    if (family) await admin.auth.admin.deleteUser(family.id)
  }
})

beforeEach(async () => {
  // Every test starts from a freshly created PIN with no wrong tries.
  await admin.from('parent_locks').delete().in('parent_id', [familyA.id, familyB.id]).throwOnError()
  expect(await as(familyA, () => pinApi.set(PIN))).toBe('ok')
})

describe('parent PIN lockout (local Supabase)', () => {
  it('locks on the fifth wrong try, not before', async () => {
    for (let attempt = 1; attempt <= 4; attempt++) {
      expect(await as(familyA, () => pinApi.verify(WRONG))).toBe('wrong')
      expect(await lockRow(familyA)).toEqual({ failed_attempts: attempt, locked_until: null })
    }

    expect(await as(familyA, () => pinApi.verify(WRONG))).toBe('locked')
    const row = await lockRow(familyA)
    expect(row.failed_attempts).toBe(0)
    expect(row.locked_until).not.toBeNull()
  })

  it('refuses the correct PIN while locked, and more tries do not change the lock', async () => {
    await wrongTries(familyA, 5)
    const locked = await lockRow(familyA)

    expect(await as(familyA, () => pinApi.verify(PIN))).toBe('locked')
    expect(await wrongTries(familyA, 3)).toEqual(['locked', 'locked', 'locked'])
    expect(await as(familyA, () => pinApi.verify(PIN))).toBe('locked')
    expect(await lockRow(familyA)).toEqual(locked)
    expect(await as(familyA, () => pinApi.hasPin())).toBe(true)
  })

  it('stays locked for five minutes, then accepts the correct PIN', async () => {
    await wrongTries(familyA, 5)

    await rewindLock(familyA, LOCK_MS - 10_000) // 4m50s later
    expect(await as(familyA, () => pinApi.verify(PIN))).toBe('locked')

    await rewindLock(familyA, 11_000) // 5m01s later
    expect(await as(familyA, () => pinApi.verify(PIN))).toBe('ok')
    expect(await lockRow(familyA)).toEqual({ failed_attempts: 0, locked_until: null })
  })

  it('gives a full five tries again after the lock expires', async () => {
    await wrongTries(familyA, 5)
    await rewindLock(familyA, LOCK_MS + 1000)

    expect(await wrongTries(familyA, 4)).toEqual(['wrong', 'wrong', 'wrong', 'wrong'])
    expect(await as(familyA, () => pinApi.verify(WRONG))).toBe('locked')
    expect(await as(familyA, () => pinApi.verify(PIN))).toBe('locked')
  })

  it('resets the count after a correct PIN', async () => {
    expect(await wrongTries(familyA, 4)).toEqual(['wrong', 'wrong', 'wrong', 'wrong'])
    expect(await as(familyA, () => pinApi.verify(PIN))).toBe('ok')
    expect((await lockRow(familyA)).failed_attempts).toBe(0)

    expect(await wrongTries(familyA, 4)).toEqual(['wrong', 'wrong', 'wrong', 'wrong'])
    expect(await lockRow(familyA)).toEqual({ failed_attempts: 4, locked_until: null })
  })

  it('locks only the family that made the wrong tries', async () => {
    expect(await as(familyB, () => pinApi.set(PIN))).toBe('ok')
    await wrongTries(familyA, 5)

    expect(await as(familyB, () => pinApi.verify(PIN))).toBe('ok')
    expect(await lockRow(familyB)).toEqual({ failed_attempts: 0, locked_until: null })
    expect(await as(familyA, () => pinApi.verify(PIN))).toBe('locked')
  })

  it('cannot be read or cleared from the browser directly', async () => {
    await wrongTries(familyA, 5)

    const { error: readError } = await familyA.client.from('parent_locks').select('*')
    expect(readError?.code).toBe('42501') // permission denied
    const { error: clearError } = await familyA.client
      .from('parent_locks')
      .update({ locked_until: null, failed_attempts: 0 })
      .eq('parent_id', familyA.id)
    expect(clearError?.code).toBe('42501')

    expect(await as(familyA, () => pinApi.verify(PIN))).toBe('locked')
  })

  it('refuses PIN calls from a signed-out visitor', async () => {
    const visitor = createClient(url, publishableKey, noSession)
    const { error } = await visitor.rpc('verify_parent_pin', { pin: PIN })
    expect(error).not.toBeNull()
  })

  it('lifts the lock when a freshly signed-in parent sets a new PIN (forgot-PIN route)', async () => {
    await wrongTries(familyA, 5)

    // The test session signed in with a password moments ago, so this is allowed.
    expect(await as(familyA, () => pinApi.set('8642'))).toBe('ok')
    expect(await lockRow(familyA)).toEqual({ failed_attempts: 0, locked_until: null })
    expect(await as(familyA, () => pinApi.verify(PIN))).toBe('wrong')
    expect(await as(familyA, () => pinApi.verify('8642'))).toBe('ok')
  })
})
