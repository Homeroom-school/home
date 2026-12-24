# Edit assignments and students: tasks

Status: approved 2026-12-23. Built and verified; waiting for approval to commit.

Nothing is committed, pushed, or merged without explicit approval. This overrides any skill that commits as it goes.

## 1. Save assignment edits safely

The riskiest part, so it comes first.

- [x] Add the `update_assignment_details` migration and apply it locally with `npx supabase@3.6.0 migration up`.
- [x] Add `updateAssignmentDetails` to `Api`, both implementations, `DataProvider`, and `useData`.
- [x] Move the throwaway-family test helpers to a shared file. The PIN tests still pass with the same assertions.
- [x] Add the demo and Supabase tests listed in `design.md`.
- [x] Break the rollback on purpose, see the test fail, then restore it.

Done when `npm test` and `npm run test:supabase` pass.

## 2. Edit an assignment on screen

Depends on task 1.

- [x] Let `AssignmentForm` start from an existing assignment, and lock the student once work has started.
- [x] Reject a title made only of spaces and limit titles to 200 characters.
- [x] Add the edit button and dialog to `ParentAssignments`.

Done when requirements 1.1 to 1.7 work in demo mode, with the keyboard, and on a narrow screen.

## 3. Edit a student

Independent of tasks 1 and 2, apart from the shared test helpers.

- [x] Add `updateStudent` to `Api`, both implementations, `DataProvider`, and `useData`, with tests.
- [x] Let `StudentForm` start from an existing student, reject a name made only of spaces, and limit names to 80 characters.
- [x] Add the edit button and dialog to the student cards in `ParentOverview`.

Done when requirements 2.1 to 2.4 work in demo mode.

## 4. Prove it and hand over

- [x] Follow `.claude/skills/verify-against-local-supabase/SKILL.md` in full and keep its output for the pull request. Saved in `verification.md`.
- [x] Try every requirement by hand against local Supabase. On screen this used a throwaway family, because opening the parent pages sets a PIN and the verify skill keeps that off seeded accounts. The seeded families were checked through the app's data code.
- [x] Review the database function for security and the two forms for accessibility.
- [x] Update `README.md`: remove editing from "Not built yet" and add the new migration version.
- [x] Run `npm run lint`, `npm test`, and `npm run build`.
- [x] Show the parent-facing result and the diff, and ask for approval to commit and open a pull request.

## 5. Close the gap found in the security review

Approved 2026-12-23.

- [x] Write failing tests: a student page opened before a move can't submit onto the sibling's record.
- [x] Make student saves check the student, in both implementations, and show a message when a save fails.
- [x] Add a lasting test for the row lock, and see it fail with the lock removed.

## Follow-up

- [ ] Separate fix: create an assignment and its links in one step, so a failed save can't leave a duplicate (Decision 3).
