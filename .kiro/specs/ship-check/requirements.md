# Ship check: requirements

Status: approved 2026-12-24, including all four recommendations. This is setup PR 1 of the agent workflow plan.

## Goal

One command, `npm run ship-check`, proves a change works. It gives the same answer on a laptop and in CI.

Today CI runs lint, the demo-mode tests, and the build. The database tests run only when someone remembers to run them on their Mac. Nothing tests the AI function or clicks through the app, and the family-isolation script skips the AI tables. A change can pass CI and still break the real product.

## What it must do

### 1. One command

1. `npm run ship-check` runs, in order: lint, type check and build, demo-mode tests, a local Supabase check, database tests, AI function tests, and browser tests.
2. It stops at the first failure, names the failed step, shows that step's output, and exits with an error.
3. Nothing is skipped quietly. If Docker, Supabase, or the test browser is missing, the check fails and prints the command that fixes it.
4. It ends with a short summary to paste into a pull request: each step's result, the commit, and whether there were uncommitted changes.
5. It passes twice in a row without waiting or cleaning up in between.

### 2. Safe to run

1. It talks only to local Supabase at `127.0.0.1:54321` and refuses any other address.
2. It never calls the real AI model, needs no API key, and costs nothing.
3. It creates its own throwaway families and deletes them afterward. Seeded and personal local accounts are untouched.
4. It never resets the database, applies migrations, or prints keys.

### 3. Missing tests it adds

1. **Family isolation.** One family can't read, change, delete, or add rows in another family's data, in all six tables: students, assignments, links, conversations, messages, and the parent PIN lock. A signed-out visitor can't either.
2. **New tables.** The check fails if a table is added without row-level security or without being listed in the isolation test.
3. **AI function.**
   - A signed-out request is refused.
   - An empty or too-long message is refused.
   - Reaching the daily cap stops the next question before it reaches the model.
   - One family can't use another family's conversation.
   - Only the date, the grade level, and the conversation itself reach the model. A student name or note added to the request's context is dropped.
   - A reply is saved, a plan comes back as assignments, and a model error shows a plain message.
4. **Browser, against local Supabase.**
   - A parent signs in, sets a PIN, adds a student, and creates an assignment. The student submits it, and the parent verifies it.
   - The parent pages stay closed without the right PIN.

### 4. CI

1. Every pull request and every push to `main` runs the same `npm run ship-check` on a clean machine with a fresh database.
2. It uses no repository secrets, so it is safe on a public repo.
3. When a browser test fails, its screenshot and trace can be downloaded from the run.

## Done when

- `npm run ship-check` passes twice in a row locally, and passes in CI on the pull request.
- Each new group of tests has been seen to fail when the behavior it protects is broken on purpose. The pull request lists what was broken and which test caught it.
- Stopping Supabase makes the check fail with a clear message.

## Decisions for the reviewer

| | Question | Recommendation | Reason |
|---|---|---|---|
| 1 | Run the full check on every pull request, even for docs? | Yes | One rule is easier to trust. CI takes about 30 seconds today and will take several minutes. |
| 2 | Add two development tools, Playwright and Deno? | Yes | Playwright drives the browser. Deno runs the AI function as it runs in production. Neither ships to families. |
| 3 | Raise the local sign-in limit from 30 to 300 per 5 minutes? | Yes | Repeated runs could hit the limit and fail for no real reason. It changes only `supabase/config.jsonc`, which configures local Supabase. |
| 4 | Move CI from Node 22 to 24? | Yes | The setup guide already asks for 24. |

## Not included

- **The agent loop, the approval rule, and GitHub protections.** These are setup PR 2. Until then every commit, push, and merge still needs approval, and GitHub won't block a merge when this check fails.
- **The two holes in the AI spending limit.** Making a plan isn't capped, and deleting messages resets the cap. Both are fixed with the past-conversations feature. This PR must not add tests that treat either one as correct.
- **The duplicate-assignment bug.** It is the trial run after setup PR 2.
- **The quality of AI answers.** A fake model can't judge that.
- **Safari, Firefox, and accessibility checks.** Browser tests use Chromium only for now.
