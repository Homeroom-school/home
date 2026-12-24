import { defineConfig } from 'vitest/config'
import { localSupabaseEnv } from './scripts/localSupabase.ts'

// The AI function against local Supabase and a fake model (`npm run test:ai`).
export default defineConfig({
  test: {
    environment: 'node',
    allowOnly: false, // a stray it.only would quietly skip the rest
    include: ['tests/ai/**/*.test.ts'],
    env: localSupabaseEnv(),
    hookTimeout: 120_000, // the first run downloads the function's packages
  },
})
