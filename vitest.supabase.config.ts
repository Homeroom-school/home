import { execFileSync } from 'node:child_process'
import { parseEnv } from 'node:util'
import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config.ts'

// Tests that need the local Supabase stack (`npm run test:supabase`). They
// create and delete their own throwaway accounts, so the API must be the local
// one: the admin key is read from the Supabase CLI and never leaves this process.
const url = 'http://127.0.0.1:54321'

function localSupabase() {
  let output: string
  try {
    output = execFileSync('npx', ['--yes', 'supabase@3.6.0', 'status', '-o', 'env'], {
      encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'],
    })
  } catch {
    throw new Error('Local Supabase is not running. Run: npx supabase@3.6.0 start --network-id homeroom-local')
  }
  const env = parseEnv(output)
  const publishableKey = env.PUBLISHABLE_KEY || env.ANON_KEY
  if (env.API_URL !== url || !publishableKey || !env.SERVICE_ROLE_KEY) {
    throw new Error('Expected the local Homeroom API at ' + url)
  }
  return { publishableKey, serviceRoleKey: env.SERVICE_ROLE_KEY }
}

const { publishableKey, serviceRoleKey } = localSupabase()

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'node',
      include: ['src/**/*.supabase.test.ts'],
      env: {
        LOCAL_SUPABASE_URL: url,
        LOCAL_SUPABASE_PUBLISHABLE_KEY: publishableKey,
        LOCAL_SUPABASE_SERVICE_ROLE_KEY: serviceRoleKey,
      },
    },
  }),
)
