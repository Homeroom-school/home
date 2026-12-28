---
inclusion: always
---

# Repository structure and placement rules

## Map

| Path | What lives there |
| --- | --- |
| `src/pages/` | Route-level screens (one file per screen). |
| `src/components/` | Shared UI components used by multiple screens. |
| `src/state/` | Client-side state providers and hooks. |
| `src/lib/` | Pure logic and the data layer. `types.ts` defines the `Api` interface; `api.supabase.ts` and `api.demo.ts` implement it; helpers carry colocated `*.test.ts` files. |
| `src/index.css` | Design tokens (colors, themes) for the whole UI. |
| `src/App.tsx`, `src/main.tsx` | Routing and app entry. |
| `supabase/migrations/` | Timestamped, forward-only SQL migrations. |
| `supabase/functions/<name>/index.ts` | One Deno Edge Function per directory; shared code goes in `supabase/functions/_shared/`. |
| `supabase/config.jsonc` | Local Supabase CLI configuration. |
| `.github/workflows/` | CI (`npm run ship-check` on PRs and pushes to main). |
| `.github/rulesets/main.json` | A copy of GitHub's protections for `main`. GitHub doesn't read it; apply changes with `gh api`. |
| `.github/pull_request_template.md` | The report every pull request includes. |
| `scripts/seed.ts` | Manual local seeding of sample families; never runs during startup. |
| `scripts/ship-check.ts` | The full check, the same locally and in CI. |
| `tests/ai/` | Tests of the AI function with a fake model. |
| `tests/browser/` | Playwright tests of whole flows. |
| `.claude/skills/` | Contributor-facing procedures (e.g., `home-workflow`, `verify-against-local-supabase`). |
| `.macroscope/` | Approvability rules for review tooling. |
| `.kiro/steering/` | These steering documents. |
| `.kiro/specs/<feature>/` | Per-feature specs: `requirements.md`, `design.md`, `tasks.md`. |

## Placement rules

- A new screen goes in `src/pages/` with its route wired in `src/App.tsx`; UI shared by more than one screen goes in `src/components/`.
- Pure logic (formatting, validation, calculations) goes in `src/lib/` with tests beside the file.
- Database changes happen **only** through new migration files; never edit a migration that has already been applied. A migration that creates a table enables its row-level security and its policies in the same file, and is added to `src/lib/isolation.supabase.test.ts`.
- Edge Function code lives only under `supabase/functions/`; anything shared between functions goes in `_shared/`.
- A new feature gets a spec directory under `.kiro/specs/<feature>/` before implementation begins.
