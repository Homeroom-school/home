import { execFileSync } from 'node:child_process'
import { parseEnv } from 'node:util'

const url = 'http://127.0.0.1:54321'

/**
 * Settings for tests that need the local Supabase stack. They create and delete
 * throwaway accounts, so this refuses any API but the local one. The admin key
 * comes from the Supabase CLI, is never printed, and must never reach the browser.
 *
 * @throws If local Supabase isn't running or isn't at the expected address.
 */
export function localSupabaseEnv() {
  let output: string
  try {
    output = execFileSync('npx', ['--yes', 'supabase@3.6.0', 'status', '-o', 'env'], {
      encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'],
    })
  } catch {
    throw new Error('Local Supabase is not running. Run: npx supabase@3.6.0 start --network-id home-local')
  }
  const env = parseEnv(output)
  const publishableKey = env.PUBLISHABLE_KEY || env.ANON_KEY
  if (env.API_URL !== url || !publishableKey || !env.SERVICE_ROLE_KEY) {
    throw new Error('Expected the local Home API at ' + url)
  }
  return {
    LOCAL_SUPABASE_URL: url,
    LOCAL_SUPABASE_PUBLISHABLE_KEY: publishableKey,
    LOCAL_SUPABASE_SERVICE_ROLE_KEY: env.SERVICE_ROLE_KEY,
  }
}
