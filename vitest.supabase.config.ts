import { defineConfig, mergeConfig } from 'vitest/config'
import { localSupabaseEnv } from './scripts/localSupabase.ts'
import viteConfig from './vite.config.ts'

// Database tests against the local Supabase stack (`npm run test:supabase`).
export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'node',
      allowOnly: false, // a stray it.only would quietly skip the rest
      include: ['src/**/*.supabase.test.ts'],
      env: localSupabaseEnv(),
    },
  }),
)
