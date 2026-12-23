---
inclusion: always
---

# Privacy and children's data

Home holds information about children. This document states what exists today, the boundaries that apply permanently, and the gate any child-facing feature must pass.

## Data inventory (current)

- One Supabase Auth user per family: the parent.
- Student rows: a first name, an optional grade level, and a color. Students are rows owned by the parent, not separate logins.
- Assignments: titles, subject, instructions, due dates, status, student notes, parent feedback, and timestamps.
- AI conversations and messages, including their stored sources.
- All of the above lives in parent-owned rows guarded by row-level security; a signed-in parent can only read and write their own family's data.

## What the parent PIN is (and is not)

The 4-digit parent PIN is a convenience gate that keeps a student out of the parent screens. It is **not authentication** and does not stop someone holding the family session with developer tools. Describe it that way anywhere it is mentioned; never market or document it as a security control.

## Permanent AI boundary rules

- Student names and free-text student notes **never** go to the model. Only non-identifying context — today's date and the student's grade level — is sent, matching `supabase/functions/ai-assistant/index.ts`.
- The daily message cap is both a cost control and an abuse control; keep it server-side.
- Any change to what is sent to the model is a spec-driven change reviewed against this document.

## COPPA-oriented gate for child-facing features

Any feature that adds student logins, student-facing chat, child-identifying analytics, or third-party sharing of child data must first pass a **written pre-implementation checklist captured in a spec**, before any implementation begins:

1. Consent flow design (verifiable parental consent).
2. Data inventory for the new feature.
3. Parental review and deletion tooling.
4. Retention limits for the new data.
5. Legal review.

## Follow-up work

Publish a public privacy policy aligned with this document.
