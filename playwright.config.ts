import { defineConfig, devices } from '@playwright/test'
import { localSupabaseEnv } from './scripts/localSupabase.ts'

// Browser tests against local Supabase (`npm run test:browser`).
// Playwright loads this file again in each worker, which inherits these settings.
// The main process always looks them up, so leftover shell settings are never trusted.
if (!process.env.TEST_WORKER_INDEX) Object.assign(process.env, localSupabaseEnv())

const baseURL = 'http://127.0.0.1:5199'

export default defineConfig({
  testDir: 'tests/browser',
  forbidOnly: true,
  retries: 0, // a retry would hide a flaky test
  reporter: 'list',
  use: { ...devices['Desktop Chrome'], baseURL, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  webServer: {
    command: 'npx vite --host 127.0.0.1 --port 5199 --strictPort',
    url: baseURL,
    reuseExistingServer: false,
    // Only the publishable key: anything starting with VITE_ is visible in the browser.
    env: {
      VITE_SUPABASE_URL: process.env.LOCAL_SUPABASE_URL!,
      VITE_SUPABASE_ANON_KEY: process.env.LOCAL_SUPABASE_PUBLISHABLE_KEY!,
    },
  },
})
