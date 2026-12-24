---
inclusion: always
---

# Product vision: Home

Home is a commercial homeschool planning and management platform. It helps families run a homeschool end to end: students see what to do today and where to do it, parents assign and verify the work, and an AI planning assistant helps parents — especially those new to homeschooling — build a structured plan and choose resources.

## Audience

- Homeschooling families, starting with California and expanding state by state.
- The parent is the account holder and the decision maker. The student uses a shared family session, not a personal login (see privacy.md).
- New homeschooling parents are a priority audience: the assistant should meet them where they are, with plain language and small, concrete next steps.

## Positioning

Home combines three things in one product:

1. **Tracking** — assignments, links out to wherever the work happens, and due dates.
2. **Parental verification** — a review queue where the parent verifies work or sends it back, preserving parental authority over what counts as done.
3. **AI planning assistance** — plans and curriculum recommendations that are accurate, current, cited, and never a substitute for the parent's judgment. Recommendations are proposals; the parent accepts, edits, or rejects them.

## Identity

- The canonical product name is **Home**.
- The product was first called "Homeroom". Use "Home" everywhere, including the local Supabase project, containers, and Docker network.
- The old name remains only in the GitHub organization (`Homeroom-school`), browser storage keys (renaming them would discard saved demo data), a comment in an already-applied migration, notes on moving from the old local setup, and the AI assistant's prompt, which changes only through the review in privacy.md.

## Monetization

- Core record-keeping and parental verification are **never paywalled**. Every family must always be able to track and verify their homeschool in full.
- Monetization targets recurring-value capabilities — AI planning depth and the curated, versioned curriculum store — priced per family when introduced.
- Specific tiers, prices, and launch timing remain **open business decisions**, to be revisited with usage evidence. Do not introduce pricing figures or tier names into code, schema, or docs.

## Desired experience

Warm, welcoming, and unhurried: a sketchbook/sketch-layout aesthetic — calm, hand-drawn feeling, generous whitespace, quiet copy, friendly to children and parents alike — rather than dense dashboard chrome. This is a recorded direction, not an implemented one; see the styling section of tech.md.

## Open decisions

- Student-facing features (student logins, student chat) — gated by privacy.md's COPPA checklist.
- Public privacy policy — to be written and aligned with privacy.md.
- Billing provider — unnamed for now.
- Long-term styling approach — see tech.md.
