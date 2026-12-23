import { configDefaults, defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config.ts'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      include: ['src/**/*.test.{ts,tsx}'],
      // These need the local Supabase stack; run them with `npm run test:supabase`.
      exclude: [...configDefaults.exclude, 'src/**/*.supabase.test.ts'],
    },
  }),
)
