---
inclusion: always
---

# Technology stack and rules

## Committed stack

- **Frontend:** React 19 + TypeScript + Vite. No second frontend framework is introduced.
- **Tests:** Vitest, colocated as `*.test.ts` beside the code they test. `npm test` runs the demo-mode suite; `*.supabase.test.ts` files run via `npm run test:supabase` against local Supabase and are skipped by CI.
- **Lint:** Oxlint (`npm run lint`); treat warnings as failures. TypeScript checks run in `npm run build`.
- **Backend:** Supabase (PostgreSQL, Auth, Edge Functions) and the Claude API.

## Local development

- Supabase CLI 3.6.0 runs the local stack through OrbStack, using the `homeroom-local` Docker network pattern described in README.md so published ports bind to this Mac only.
- Each developer uses their own local database, test accounts, and keys. Demo mode (`npm run dev -- --mode demo`) runs the app with browser-only data and canned AI responses, with no Supabase connection.

## Hard rules

- **Auth model:** exactly one Supabase Auth user per family (the parent). Students are rows owned by that parent, not separate logins. Any change to this rule goes through privacy.md's COPPA checklist first.
- **Database:** row-level security is enabled on every public table in the same migration that creates it, with policies granting access only to the owning parent. Migrations are timestamped and forward-only; never edit an applied migration.
- **AI access:** all Claude/Anthropic API calls happen server-side in Supabase Edge Functions (Deno), never from the browser. The browser only talks to Supabase.
- **Secrets:** `ANTHROPIC_API_KEY`, service-role keys, and database passwords live only in Edge Function secrets/environment variables. They must never appear in code, logs, or anything prefixed `VITE_` — that prefix is visible in the browser.
- **Data layer:** the frontend talks to a single `Api` interface defined in `src/lib/types.ts`, implemented by `src/lib/api.supabase.ts` and `src/lib/api.demo.ts`. New backend capabilities extend that interface **and both implementations**, keeping demo mode a first-class path rather than an afterthought.

## Styling (open decision)

Styling is **not** a committed long-term choice. Today the app uses utility classes plus CSS design tokens in `src/index.css` (a Tailwind toolchain is present in devDependencies to support this). The desired direction is a warm, sketchbook/sketch-layout aesthetic — calm, hand-drawn feeling, generous whitespace, quiet copy, friendly to children and parents — inspired by the feel of https://www.whichai.dev/with-design-skill/gpt-6.3-astra/3. Deciding to keep, replace, or extend the current approach is a spec-driven change, never an incidental refactor.
