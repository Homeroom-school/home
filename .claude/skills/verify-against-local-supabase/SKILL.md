---
name: verify-against-local-supabase
description: Use whenever a change touches src/lib/api.supabase.ts, supabase/migrations/, supabase/functions/, row-level security, the parent PIN, scripts/seed.ts, or how src/state/DataProvider.tsx loads and saves data. Proves the change works against the local Supabase database, not demo mode, before the change is called done.
---

# Verify against local Supabase, not demo mode

Homeroom has two backends behind one `Api` interface: `api.supabase.ts` and
`api.demo.ts`. The demo one always succeeds. `npm test`, `npm run preview`, and
`npm run dev` in a checkout without `.env.development.local` all use demo mode,
so they can pass while the real backend is broken.

## Done means
The PR description contains, pasted verbatim:
1. Output of `scripts/check-backend.sh` with every line `ok:`.
2. Output of `npm run db:seed` followed by `scripts/check-rls.ts`, every line `ok:`.
3. Evidence of the changed behavior against local Supabase: the command or
   steps you ran, signed in as a family, and what you saw (row counts,
   query output, or the network request going to `127.0.0.1:54321`).
4. Output of `npm run test:supabase`, plus one run where you broke the behavior
   on purpose and a test failed, if you added or changed a test there.

"`npm test` passed" on its own does not meet this bar.

## Excuses and answers
| If you're thinking... | Do this instead |
|---|---|
| "The tests pass." | They run against `api.demo.ts`. Run the change against Supabase. |
| "I checked it in `npm run preview`." | Preview builds skip `.env.development.local` and fall back to demo. Use `npm run dev` after `check-backend.sh` passes. |
| "Both implementations share the interface, so they behave the same." | Only Supabase has row-level security, the PIN lockout, constraints, and real network errors. |
| "It's just a refactor; behavior is unchanged." | Then the same commands give the same output before and after. Show both. |
| "Local Supabase is a hassle to start." | It's already set up. `check-backend.sh` tells you the one command that's missing. |
| "My new test passed on the first run." | Break the behavior on purpose, watch the test fail, then restore it. A test that can't fail proves nothing. |
| "One family works, so RLS is fine." | A leak only shows up with a second family. `check-rls.ts` checks both. |

## Steps
1. From the project root, run `.claude/skills/verify-against-local-supabase/scripts/check-backend.sh`.
   Fix whatever it reports before going further. Do not continue in demo mode.
2. If the change adds or edits a migration, run `npx supabase@3.6.0 migration up`, then re-run step 1.
3. Run `npm run db:seed`, then
   `npx tsx .claude/skills/verify-against-local-supabase/scripts/check-rls.ts`.
4. Exercise the changed behavior against local Supabase and check the result
   in the database. To look around, sign in as `river@example.test` (password
   `Homeroom-local-42!`). For anything that changes or locks account state
   (PIN, lockouts, deletes), create throwaway users as
   `supabase/tests/parent-pin.test.ts` does, and delete them afterward. Run
   `npm run test:supabase`. Inspect with `docker exec supabase_db_homeroom psql -U postgres -c "<query>"`.
5. If the change touches who can see or edit rows, repeat step 4 as
   `forest@example.test` and confirm it cannot see or change river's rows.
6. If anything fails, fix it and go back to step 1.
7. Paste the output of steps 1, 3, and 4 (and 5 if run) into the PR description.
   See `examples/pr-description.md`.

## Gotchas
- T3 worktrees and fresh clones have no `.env.development.local` (it's
  gitignored). `npm run dev` there silently runs in demo mode. Copy the file
  from the main checkout or follow README first-time setup step 3.
- An empty or unseeded database proves little. Seed first, and when testing
  the seed script itself, delete a seeded row and re-run to prove it refills.
- A database that already holds seed data hides the create path. Say which
  path your run exercised.
- Never run `supabase db reset`, `stop --no-backup`, or delete Docker volumes
  without asking: they erase local accounts and rows.
- Studio and `psql -U postgres` bypass RLS. Use them to inspect, never as proof
  that a family can or cannot see something; that proof comes from signing in.
- To prove a test can fail, break the behavior, not the test: change the
  local database function (for example with `create or replace function`),
  run the test, then restore the function
  from its migration file and confirm the test passes again. Never edit the
  migration file to do this.
- Don't paste output from `supabase status` without `-o env | cut -d= -f1`;
  it prints keys.
- The Supabase CLI prints JSON when it detects an AI agent and tables in a
  normal terminal. Don't parse CLI output in scripts; query the database. Test
  any script you add here from a plain terminal too. If you can't open one,
  say so in the PR and ask the reviewer to run it once in Terminal.
