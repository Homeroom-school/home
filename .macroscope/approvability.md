---
mode: strict
preview: true
conclusion: neutral
waitsFor:
  - verify
alwaysApprove:
  - "README.md"
  - "docs/**"
neverApprove:
  - "supabase/**"
  - "src/lib/api.supabase.ts"
  - "src/lib/supabase.ts"
  - "src/lib/pin.ts"
  - "src/state/AuthProvider.tsx"
  - "src/state/useAuth.ts"
  - "src/state/LockProvider.tsx"
  - "src/state/useLock.ts"
  - "src/pages/Login.tsx"
  - "src/components/ParentGate.tsx"
  - "scripts/seed.ts"
  - "scripts/ship-check.ts"
  - ".github/**"
  - ".macroscope/**"
  - "CODEOWNERS"
---

## Required checks
- Require the GitHub Actions `verify` check (`npm run ship-check`: lint, build, demo-mode tests, and the database, AI function and browser tests against local Supabase) to have completed and passed. Do not approve if `verify` failed, was skipped, or did not finish.

## Always require human review
- Any change to `safeUrl` in `src/lib/format.ts` or `LinkPill` in `src/components/ui.tsx` that weakens URL validation/sanitization or removes `rel="noopener noreferrer"`.
- Any change to `src/components/ui.tsx` that breaks modal keyboard/focus behavior (`Modal`), form semantics, or accessibility attributes, or introduces data fetching, auth, or state mutations.
- Any change to `src/lib/subjects.ts` that alters assignment lifecycle states (`STATUS_META`) in a way that affects `todo`, `in_progress`, `submitted`, `verified`, or `needs_changes` behavior.
- Any test change (`src/**/*.test.ts`, `src/**/*.test.tsx`) that deletes, skips, or weakens existing assertions without an equivalent or stronger replacement.
- Any change that touches `src/state/DataProvider.tsx`, `src/lib/types.ts`, `src/lib/ai.ts`, routing between student (`/`) and parent (`/parent/*`) views, secrets or `VITE_*` variables, dependencies, or build/lint/test configuration. Note that `npm test` and `npm run preview` run in demo mode (`src/lib/api.demo.ts`). CI also tests against local Supabase, but only the behavior those tests cover.
- Any change to the instructions agents follow (`AGENTS.md`, `.claude/**`, `.kiro/steering/**`) or to the checks themselves (`scripts/localSupabase.ts`, `tests/**`, test and Playwright configuration).

## Before turning preview off
- Put `.claude/**` and `AGENTS.md` back in `neverApprove`. They were removed so these pull requests get a verdict while Macroscope only advises. A path in `neverApprove` is a hard stop; the written rules above rely on judgment.

## Eligible for auto-approval
- Small, focused styling and design-token tweaks in `src/index.css` and isolated presentational updates in `src/components/Brand.tsx` and `src/components/ui.tsx`.
- Pure formatting, date, and helper updates in `src/lib/format.ts` and display-only updates in `src/lib/subjects.ts` with passing unit tests.
- Additive unit tests (`src/**/*.test.ts`, `src/**/*.test.tsx`) that preserve or strengthen existing coverage.
