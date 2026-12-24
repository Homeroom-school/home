# Ship check: design

Status: approved 2026-12-24, including all four recommendations. Implements `requirements.md`.

## The command

`scripts/ship-check.ts`, run with `tsx`, runs each step as a child process and stops at the first failure.

| Step | Runs |
|---|---|
| Lint | `npm run lint` |
| Type check and build | `npm run build` |
| Demo-mode tests | `npm test` |
| Local Supabase | `check-backend.sh --backend-only` |
| Database tests | `npm run test:supabase` |
| AI function tests | `npm run test:ai` |
| Browser tests | `npm run test:browser` |

Fast steps come first so a typo fails in seconds. `--backend-only` is a new flag that skips the `.env.development.local` check, because the tests pass their own settings and CI has no such file. Without the flag, `check-backend.sh` behaves as it does today.

The script never starts Supabase or applies migrations. It prints the command instead, so a check never changes someone's local database structure.

## Family isolation

New file `src/lib/isolation.supabase.test.ts`, using the existing throwaway-family helpers. It tries each forbidden action as a signed-in family with the browser key, then uses the admin client to confirm nothing changed.

It also asks the database for every table in the `public` schema. The test fails if one has row-level security off or isn't in the test's list.

`check-rls.ts` stays for now because the verify skill uses it. Setup PR 2 rewrites that skill and can remove it.

## AI function

The tests start two local processes:

1. A fake Anthropic server that records each request and returns a scripted reply.
2. The unchanged `supabase/functions/ai-assistant/index.ts`, running in Deno. `ANTHROPIC_BASE_URL` points it at the fake server, with a made-up key and a low `AI_DAILY_MESSAGE_LIMIT`.

Sign-in, row-level security, and saved messages use the real local database. Deno gets network access only to `127.0.0.1`, so a mistake can't reach the real model. Its packages are downloaded in a separate step first.

The tests live in `tests/ai/` and run in Vitest with their own config. The local-Supabase lookup moves to `scripts/localSupabase.ts`, shared by all three test configs. Deno is pinned to 2.1.4, the version inside local Supabase's function runtime. That version has no setting for the port, so a small launcher, `serve.deno.ts`, sets it and then loads the unchanged function.

**Tried on 2026-12-24** in a throwaway script with broader Deno permissions. The function answered a signed-out request with 401, streamed the fake reply, and returned 429 at the cap. A student name added to the context didn't reach the model. The `127.0.0.1`-only restriction was proven during the build: a request to `api.anthropic.com` is blocked.

### Alternatives considered

- **`supabase functions serve`.** Closer to production, but it takes over the local function container that a developer may be using.
- **Moving the logic out to test it alone.** This changes working code and stops testing sign-in and row-level security together.

The tests skip Supabase's gateway, so they don't cover its routing or its own token check. The function checks the sign-in itself, and that is tested.

## Browser tests

Playwright with Chromium, in `tests/browser/`. It starts Vite on its own port with the local Supabase address and publishable key passed in, so it can't fall into demo mode or collide with `npm run dev`. The first test confirms the sign-in screen appears, which demo mode never shows.

Each test creates its own family and finds controls by label or role. There are no automatic retries, because a retry would hide a flaky test. Traces and screenshots are kept only on failure and are ignored by Git.

## CI

`.github/workflows/ci.yml` keeps one job named `verify`, because the Macroscope approval rules wait for that name. The job:

1. Installs Node 24, packages, and Chromium.
2. Creates the `home-local` network and starts Supabase 3.6.0, which applies every migration to an empty database.
3. Runs `npm run ship-check`.
4. Uploads Playwright's output if it fails.

It has a 20-minute limit and keeps read-only repository access. `.macroscope/approvability.md` is updated to describe the new contents of `verify`.

## Known limits

- All checkouts share one local database. If another branch has applied a migration this one lacks, the Supabase step fails and lists both sets. CI always starts clean.
- Every full check needs Docker running.

## Undo

Revert the pull request. It changes no app code, migrations, or stored data.
