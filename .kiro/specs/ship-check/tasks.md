# Ship check: tasks

Status: approved 2026-12-24, including all four recommendations.

Nothing is committed, pushed, or merged without explicit approval.

Stop and ask if the same failure survives five attempts, if a test exposes a bug in the app, or if this spec turns out to be wrong. Never weaken or skip a test to make the check pass.

## 1. The command

- [x] Add `--backend-only` to `check-backend.sh`.
- [x] Add `scripts/ship-check.ts` and `npm run ship-check` with the steps that exist today.
- [x] Raise the local sign-in limit in `supabase/config.jsonc`. It takes effect the next time local Supabase restarts.

Done when it passes, and when it fails clearly for a lint error, for missing Docker, and for stopped Supabase. Simulate the last two without stopping the shared stack.

## 2. Family isolation

- [x] Add `isolation.supabase.test.ts` for all six tables, signed in and signed out.
- [x] Add the check for new tables.
- [x] Break one policy in the local database, see the test fail, then restore it.

Done when requirements 3.1 and 3.2 pass.

## 3. AI function

- [x] Prove the function runs with network access limited to `127.0.0.1`.
- [x] Add the fake model server, the test config, and `npm run test:ai`.
- [x] Add the tests in requirement 3.3.
- [x] In a temporary copy of the function, remove the cap and send the student name. See a test fail for each.

Done when requirement 3.3 passes with no real API key present.

## 4. Browser

- [x] Add Playwright and `npm run test:browser`.
- [x] Add the two flows in requirement 3.4.
- [x] Break the PIN gate on purpose, see the test fail, then restore it.

Done when both flows pass five times in a row.

## 5. CI and handover

- [x] Update `ci.yml` and `.macroscope/approvability.md`.
- [x] Update `README.md` and the steering files `tech.md` and `structure.md`.
- [x] Run `npm run ship-check` twice in a row.
- [x] Have a fresh agent review the diff against this spec. Fix confirmed problems.
- [ ] Show the result and ask for approval to commit, push, and open a pull request.
- [ ] After approval, confirm CI passes on the pull request.
