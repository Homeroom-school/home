// Throwaway families for tests that use local Supabase. Each test file passes
// its own marker, so files running side by side only clean up after themselves.
import { spawn } from 'node:child_process'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = process.env.LOCAL_SUPABASE_URL!
const publishableKey = process.env.LOCAL_SUPABASE_PUBLISHABLE_KEY!
const serviceRoleKey = process.env.LOCAL_SUPABASE_SERVICE_ROLE_KEY!
if (url !== 'http://127.0.0.1:54321') throw new Error('These tests only run against local Supabase')
const noSession = { auth: { persistSession: false, autoRefreshToken: false } }

/** A throwaway account, and a client signed in as it with the browser key. */
export type Family = { id: string; email: string; password: string; client: SupabaseClient }

/** Bypasses row-level security: for setup, cleanup and inspection, never as the subject of a test. */
export const admin = createClient(url, serviceRoleKey, noSession)

/** A visitor with the browser (publishable) key who hasn't signed in. */
export const signedOutClient = () => createClient(url, publishableKey, noSession)

/** Create a family and sign in with the browser key, exactly as the app does. */
export async function createFamily(marker: string, label: string): Promise<Family> {
  const email = `${marker}-${label}-${crypto.randomUUID().slice(0, 8)}@example.test`
  const password = crypto.randomUUID()
  const { data, error } = await admin.auth.admin.createUser({
    email, password, email_confirm: true, app_metadata: { home_test: marker },
  })
  if (error) throw error
  const client = signedOutClient()
  const { error: signInError } = await client.auth.signInWithPassword({ email, password })
  if (signInError) throw signInError
  return { id: data.user.id, email, password, client }
}

/** Deleting the account cascades to every row the family owns. */
export async function deleteFamilies(...families: Array<Family | undefined>) {
  for (const family of families) {
    if (!family) continue
    const { error } = await admin.auth.admin.deleteUser(family.id)
    if (error) throw error
  }
}

/** Remove families left behind by an earlier run that crashed before cleanup. */
export async function deleteStaleFamilies(marker: string) {
  const { data, error } = await admin.auth.admin.listUsers({ perPage: 1000 })
  if (error) throw error
  const anHourAgo = Date.now() - 60 * 60 * 1000
  for (const user of data.users) {
    if (user.app_metadata.home_test === marker && new Date(user.created_at).getTime() < anHourAgo) {
      await admin.auth.admin.deleteUser(user.id)
    }
  }
}

/** Run SQL as the database owner, straight in the local container. */
function psql() {
  const child = spawn('docker', ['exec', '-i', 'supabase_db_home', 'psql', '-U', 'postgres', '-qtAX', '-v', 'ON_ERROR_STOP=1'])
  let output = ''
  child.stdout.on('data', (chunk) => (output += chunk))
  child.stderr.on('data', (chunk) => (output += chunk))
  const closed = new Promise<void>((resolve, reject) =>
    child.on('close', (code) => (code ? reject(new Error(output)) : resolve())),
  )
  closed.catch(() => {}) // reported when awaited
  return { child, closed, output: () => output }
}

/** Ask the database a question as its owner. Returns one string per row. */
export async function queryDatabase(sql: string): Promise<string[]> {
  const query = psql()
  query.child.stdin.end(`${sql};\n`)
  await query.closed
  return query.output().split('\n').filter(Boolean)
}

/**
 * Pause a save halfway: make a change but don't commit it, start `work`, wait
 * until the database shows `work` is stuck behind that change, then commit.
 * This makes two saves collide every time instead of relying on timing.
 */
export async function whileSaving<T>(sql: string, work: () => Promise<T>): Promise<T> {
  const holder = psql()
  holder.child.stdin.write(`begin;\n${sql};\nselect 'pid=' || pg_backend_pid();\n`)
  const poll = async (what: string, ready: () => Promise<boolean> | boolean) => {
    const deadline = Date.now() + 4000
    while (!(await ready())) {
      if (Date.now() > deadline) throw new Error(`Timed out waiting for ${what}. ${holder.output()}`)
      await new Promise((resolve) => setTimeout(resolve, 25))
    }
  }
  try {
    await poll('the first save', () => /pid=\d+/.test(holder.output()))
    const pid = /pid=(\d+)/.exec(holder.output())![1]
    const result = work()
    result.catch(() => {}) // reported when awaited
    await poll('the second save to be stuck', async () => {
      const check = psql()
      check.child.stdin.end(`select count(*) from pg_stat_activity where ${pid} = any(pg_blocking_pids(pid));\n`)
      await check.closed
      return check.output().trim() !== '0'
    })
    holder.child.stdin.end('commit;\n')
    await holder.closed
    return await result
  } finally {
    holder.child.stdin.end() // without a commit, closing rolls the change back
  }
}
