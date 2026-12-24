# Garden redesign: tasks

Status: revised 2026-12-24 for the garden look, with the answers given that day. Task 1 is built and approved to merge.

Nothing is committed, pushed, or merged without explicit approval. Each task is one pull request. `npm run lint`, `npm test`, and `npm run build` pass before each is shown. CI also runs `npm run ship-check`.

## 0. Before starting

- [x] The rename to Home is merged (PR #13).
- [x] Editing assignments and students is merged (PR #11).
- [x] Approve the welcome page (2026-12-24).
- [x] Drop the old rename edits, and start `feat/garden-welcome-page` from the current `main`.

## 1. Welcome page

Adds one page at `/welcome`. Changes no existing screen.

- [x] Write the failing route and dialog tests.
- [x] Add the three font packages, loaded only on this page for now.
- [x] Save the smaller paintings and compare them with the originals.
- [x] Build `src/pages/Welcome.tsx` with its own styles and the corrected wording.
- [x] Show it at `/welcome`, with "Welcome Home" turned off.
- [x] Measure contrast and download size again on the real page.
- [x] Compare it with the example at phone and computer widths, then delete `design/garden/` and `.kiro/specs/home-garden/`.

Done when requirements 1.1 to 1.7 and 5.6 hold.

**Stop and show.**

## 2. Shared pieces

Needs the answer about dark mode.

- [ ] Replace the color tokens, day and night.
- [ ] Switch the app to the new fonts and remove Inter.
- [ ] Restyle the pieces in `ui.tsx` without changing their names or props.
- [ ] Replace the logo and the browser tab icon.
- [ ] Check that every existing screen still works in day and night colors.

Done when requirements 2.1, 2.2, 2.6, and 5.1 hold.

## 3. Student page

- [ ] Write the failing test for checking off and sending work.
- [ ] Rebuild `StudentHome.tsx`, with the box for each status and the flower strip.
- [ ] Check loading, no students, no work, a failed save, and everything done.

Done when requirements 3.1 to 3.5 and 5.2 to 5.5 hold on this page.

**Stop and show.** The parent pages start only after you approve this one.

## 4. Parent overview and navigation

- [ ] Write the failing tests for the student sentence, then the function.
- [ ] Rebuild `ParentOverview.tsx` with work to check first and no number boxes.
- [ ] Rebuild the navigation in `ParentShell.tsx`.

Done when requirements 4.1 to 4.3 hold.

## 5. Assignments and forms

- [ ] Rebuild the list and filters in `ParentAssignments.tsx`.
- [ ] Restyle `AssignmentForm.tsx` and `StudentForm.tsx`, keeping every rule from `edit-records`.

Done when creating, editing, filtering, and deleting work as before, by keyboard and on a phone.

## 6. Assistant, sign-in, and PIN

- [ ] Restyle `Assistant.tsx`, including long answers, tables, sources, errors, and the plan dialog.
- [ ] Restyle `Login.tsx`, `ParentGate.tsx`, and `PinInput.tsx` without touching their logic.

Done when requirements 4.4 and 4.5 hold and `npm run test:supabase` passes.

## When you decide what "Welcome Home" opens

- [ ] Turn the button on, add "Sign in" to the top row, and show the page to signed-out visitors at `/`.

## 7. Finish

- [ ] Remove `ProgressBar`, `faint`, and any icons no longer used.
- [ ] Go through every requirement on every screen, and record the result in `verification.md`.
- [ ] In `product.md`, update "Desired experience" to the garden look and close the open styling decision.
