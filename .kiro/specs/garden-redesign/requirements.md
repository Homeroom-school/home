# Garden redesign: requirements

Status: revised 2026-12-24 for the garden look, with the answers given that day. The welcome page is approved. Later tasks wait for the decisions below. Replaces the sketchbook version approved 2026-12-23.

## Goal

Bring the look of the garden homepage (`design/garden/`) into the real app, so Home feels like a family's front porch and not a business dashboard.

The app keeps doing exactly what it does today. This work changes how screens look, how they are laid out, and what new visitors see first.

## What changes

### 1. Welcome page

1. The garden page is in the real app at `/welcome`, for anyone, signed in or not.
2. "Welcome Home" does nothing yet, as in the example.
3. Until that button leads somewhere, signed-out visitors at `/` still get the sign-in form. Otherwise families would meet a page with no way in.
4. "How it works" and "FAQ" open the same dialogs as the example.
5. Nothing else in the app changes with this step, including sign-in.
6. Every sentence on the page is true of the app when it ships. `design.md` lists each claim and the corrected wording.
7. On a phone, the artwork and fonts together are under 400 KB. The example is 943 KB.

### 2. Look and type

1. Inter and the purple-blue accent are gone, including from the browser tab icon.
2. Short headings written by Home use the garden's headline font. Everything else uses its plain reading font. Only the word "starts" on the welcome page is in cursive.
3. Anything a person typed (names, titles, instructions, notes, feedback) is always in the plain font.
4. Small capital-letter headings, pill-shaped labels, and icons used as decoration are gone. Main buttons keep the garden's rounded shape.
5. White rounded cards are no longer the default container. Lists are ruled lines on a cream page. A bordered sheet is used only for work to check, forms, and dialogs.
6. Dark mode stays, with new night colors. The welcome page always looks the same. (Still open, see the end)

### 3. Student page

1. It opens with "Today", the date, and the student's name, followed by one list of work.
2. Each piece of work has a box to check. Checking it opens the optional note, and "Send to parent" sends it, as today.
3. The box shows a red check once work is sent. The title is crossed off only after a parent verifies it.
4. Work that was sent back comes first, with the parent's message in red and the words "Try again", so color is never the only signal.
5. Switching students, opening a link, undoing a sent item, the overdue warning, and the "didn't save" message all still work.

### 4. Parent pages

1. The overview opens with the work waiting to be checked. The four number boxes are gone.
2. Nothing in those boxes is lost. Each student's line says in words how much is to do, overdue, due in the next 7 days, and verified.
3. The edit buttons for assignments and students stay visible without hovering.
4. Assignments, the assistant, forms, dialogs, sign-in, and the parent PIN screens all get the same look.
5. The PIN is still described as a way to keep students out of the parent pages, never as security.

### 5. It works for everyone

1. Text has a contrast of at least 4.5 to 1, and control outlines at least 3 to 1, in day and night colors. Over the painting, this is measured at the hardest spot behind each word.
2. Reading text on the student page is at least 18px. No text in the app is smaller than 14px.
3. Buttons, checkboxes, and tabs are at least 44px tall on a phone.
4. Every screen works at 320px wide, at 200% zoom, with only a keyboard, and with VoiceOver.
5. People who ask their device for less motion see no animation.
6. Signed-in families never download the welcome painting.

## The four earlier decisions

| | Decision on 2026-12-23 | Now |
|---|---|---|
| 1 | The welcome page is the first thing new visitors see | Still the aim. It waits until "Welcome Home" leads somewhere |
| 2 | Keep dark mode, using the evening colors from the welcome page | **Needs a new answer.** The garden has no evening scene. See the end |
| 3 | Red check when the child sends work, crossed off when the parent verifies it | Still holds |
| 4 | Build the welcome page before the app screens | Still holds |

## What the garden replaces

These were in the sketchbook version and are dropped: the house that colors in, the sample checklist, the three-step and planning sections, "(cursive's becoming a lost art)", and handwritten headings.

## Not included

- **Data, database, and assistant behavior.** No change to `types.ts`, the two api files, `DataProvider.tsx`, `pin.ts`, or `supabase/`.
- **Putting the site online.** No hosting is set up in this project.

## Before the public can visit

These don't block the build, but they block launching the page:

- What "Welcome Home" opens, and how families reach sign-in from the page.
- A public privacy policy, linked from the welcome page.
- A choice of hosting and web address.
- The assistant turned on for the live site. Otherwise its lines come off the page.

## Answers given 2026-12-24

- "Welcome Home" opens nothing yet.
- The garden look replaces the sketchbook look.
- The three sentences are corrected and the FAQ answer is added, as listed in `design.md`.
- The leftover rename edits are thrown away. Done.

## Still open

Asked again 2026-12-24, and the answer was "not yet".

Keep dark mode, with new night colors? Recommendation: yes, with deep navy, cream text, and yellow buttons. The app has it today, and parents often plan at night. This is needed before task 2, not before the welcome page.
