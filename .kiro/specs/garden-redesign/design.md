# Garden redesign: design

Status: revised 2026-12-24 for the garden look, with the answers given that day. The welcome page is approved. Later tasks wait for the decisions in `requirements.md`.

## Styling decision

Keep Tailwind and the color tokens in `src/index.css`, and replace their values. Components already use names such as `bg-surface` and `text-muted`, so most of the new look arrives through one file. This settles the open styling decision in `product.md`.

## Welcome page

### Where it lives

`/welcome` is a new route beside `/login` in `src/App.tsx`, outside `FamilyArea`. No other route changes, and `Login.tsx` isn't touched. "Welcome Home" stays a disabled button.

### Later, when "Welcome Home" leads somewhere

That is its own small change, made once you decide what the button opens. Two findings to keep for it:

- The page then takes over `/` for signed-out visitors, as an exception inside `FamilyArea`. `/` and `/parent` must stay inside the same `FamilyArea`. Splitting them would reload the data and reset the PIN lock on every move between student and parent pages.
- A "Sign in" link belongs in the top row. Under the button it lands on the hedge on some computer screens, where contrast falls to 1.1 to 1. In the top row it fits at 320px wide and never falls below 5.3 to 1.

### Is every sentence true?

Checked against `main` at b76721c.

| Sentence | True today? | Wording to ship |
|---|---|---|
| "Plan your homeschool week, share lessons, and review your children's work in one place." | Partly. Nothing can be shared outside the family | "Plan your homeschool week, set lessons for each child, and review their work in one place." |
| "You choose what goes on the schedule." | No. There are due dates but no schedule | "You choose what goes on each child's list." |
| "...sends the work back with an optional note." | No. A child marks work finished and can't attach it | "Each child opens their list, follows your instructions, and marks the work finished, with a note for you if they like." |
| "Mark it complete or send it back with a suggestion." | Yes | Same |
| Own curriculum, several children, no child account, who picks lessons | Yes | Same |
| The assistant suggests activities and shows its sources | Yes, if it is turned on | Same |
| Not on the page: what the assistant is sent | | New FAQ, "What does the assistant see?" "What you type in the chat, today's date, and the grade level you pick. Home doesn't send it your children's names or their notes." |

### Contrast over the painting

Measured in a browser at 13 screen sizes, from 320 to 2560px wide, against every pixel behind each line of text.

- All text in the example passes. The lowest result is 5.3 to 1, for the name "Home" at 1280px.
- Before the painting loads, text sits on plain sky blue at 7.4 to 1.
- Any text added or moved is measured again, because the trees start just below the button.

### Download size

| On a phone | Example | Plan |
|---|---|---|
| Painting | 743 KB | 182 KB |
| Fonts | 201 KB | 184 KB |
| Total | 943 KB | 366 KB |

- The phone painting is saved at 1200px wide and medium quality. A test at the same quality looked the same as the original side by side, apart from slightly softer paper grain. The wide painting goes from 735 KB to 347 KB, at full size.
- A phone downloads only the tall painting, and a computer only the wide one.
- `Welcome.tsx` loads with `React.lazy`, so signed-in families download none of it.

### Building it

The page gets its own stylesheet, limited to that page. The example styles every heading and button on the page, which would leak into the app. Its dialogs keep their close button, Escape, and focus behavior. Each top-row control gets a touch area of at least 44 by 44px.

`design/garden/` and `.kiro/specs/home-garden/` are deleted once the real page matches.

## Fonts

| Package (all OFL-1.1) | Use |
|---|---|
| `@fontsource-variable/fraunces` | Short headings written by Home |
| `@fontsource-variable/dm-sans` | Everything else |
| `@fontsource/dancing-script`, weight 600 | The word "starts" |

These are three new dependencies, served from our own site. `@fontsource-variable/inter` is removed. The example's own font files lack letters such as Ł and Đ, so a child's name could show in mixed fonts. The packages add more accented letters and download them only when needed. Arial covers any still missing.

## Colors

Taken from the painting. Each text and outline color was calculated against all four backgrounds in its mode. The lowest text result is 5.2 to 1, and the lowest outline is 3.1 to 1.

| Token | Day | Night | Use |
|---|---|---|---|
| `canvas` | `#fffdf2` | `#0d2438` | Page |
| `surface` | `#ffffff` | `#15324a` | A sheet, form, or dialog |
| `sunken` | `#f3f0df` | `#091b2b` | Quiet background |
| `sky` (new) | `#d3ebf5` | `#1c4260` | Page header band |
| `line` | `#c9d8df` | `#2b4c66` | Ruled lines. Decoration only |
| `box` (new) | `#6d8496` | `#7d9bb0` | Outlines of fields and checkboxes |
| `ink` | `#103452` | `#fdf6e0` | Text |
| `muted` | `#46617a` | `#b3c8d6` | Secondary text |
| `accent` | `#103452` | `#ffc65c` | Main button |
| `on-accent` (new) | `#fffdf2` | `#0d2438` | Text on the main button |
| `pen` (new) | `#a93213` | `#ffa286` | Checks, parent feedback, overdue, errors, focus outline |
| `success` | `#2a6a3c` | `#9fd8a4` | Verified |
| `warn` | `#7a5206` | `#ffc65c` | Demo mode notice |

`faint` is too pale for text. Its uses move to `muted`, then it is removed. Subject colors become plain words. Student colors stay, as a small tab beside the name.

## Pictures inside the app

One picture: a strip of the garden's flowers along the bottom of the student page, cut from the painting, under 60 KB, and loaded last. Parent pages have none. The sunrise-over-a-book logo from the example replaces the current logo and browser tab icon.

## Shared pieces (`src/components/ui.tsx`)

Names and props stay the same, so screens keep working while they wait their turn.

| Piece | Becomes |
|---|---|
| `Button` | The garden's rounded navy button, an outlined second button, and underlined text for quiet actions |
| `Card` | A sheet with a thin outline and no shadow. Lists stop using it as each screen is redone |
| `StatusBadge`, `SubjectChip` | Plain words, with no background |
| `Avatar` | A small tab in the student's color with their initial |
| `LinkPill` | An underlined link with the site name. `safeUrl` and `rel="noopener noreferrer"` stay exactly as they are |
| `ProgressBar` | Removed. The count is written as words |
| `Field`, `Input`, `Select`, `Textarea` | A clear outline and 16px text, which also stops iPhones zooming in |
| `Modal` | The garden's cream dialog. Keeps its label, focus, and Escape behavior |
| `EmptyState` | A sentence and the next step, with no icon in a circle |

## Screens

### Student page

```
 [sky band]  Home                        For parents
             [Maya] [Theo]      only if 2 or more
 ---------------------------------------------------
 Today                        Thursday, December 24
 Maya, you have 4 things to do.

 [ ]  Paragraph: my favorite place         Try again
      Writing. 2 days overdue
      From your parent: Add a closing sentence (red)
 ---------------------------------------------------
 [ ]  Multiplying by 2-digit numbers       Due today
      Math. Watch the two intro videos, then...
      Open Khan Academy
 ---------------------------------------------------
 With your parent
 [v]  States of matter lab notes                Undo

 Done
 [v]  ~~Spanish: food words, unit 3~~
 [flowers along the bottom]
```

| Status | Box | Words | Title |
|---|---|---|---|
| `needs_changes` | Empty | Try again | Bold |
| `todo` | Empty | Due date | Bold |
| `in_progress` | Half-drawn check | Started | Bold |
| `submitted` | Red check | With your parent | Normal |
| `verified` | Red check | Checked by a parent | Crossed off |

The box is a real `button`, because pressing it opens the note and doesn't finish the work by itself. Its label says so, for example "I finished Multiplying by 2-digit numbers".

### Parent overview

```
 Home      Overview   Assignments   Assistant      Lock
 ---------------------------------------------------
 Two things to check
  .------------------------------------------.
  | States of matter lab notes               |
  | Maya, science. Due yesterday             |
  | "I did the ice experiment twice..."      |
  |                 Send back   [ Verify ]   |
  '------------------------------------------'
 Your students                          Add student
 ---------------------------------------------------
 Maya, 4th grade                               Edit
 4 to do, 1 of them overdue. 3 due in the next 7 days. 1 verified.
```

A new tested function in `src/lib/format.ts` writes each student's sentence. Today's rules for "overdue" and "due in the next 7 days" don't change.

### The rest

- **Parent navigation:** words across the top. Phones keep the bottom bar. Change PIN, sign out, and the demo notice move to the foot of the page.
- **Assignments:** ruled rows. Filters become underlined words with counts. Edit and Delete are words and always visible.
- **Assistant:** sources stay under each answer, and the note about what is sent stays.
- **Sign-in and PIN:** one sheet on the page. The logic isn't touched.

## Testing

New tests, with no new test library:

- `/welcome` shows the garden page, signed in and out, with "Welcome Home" turned off.
- Signed out, `/` and `/parent` still go to `/login`. Signed in, `/` shows the student page.
- "How it works" and "FAQ" open the right dialog.
- The student sentence for zero, one, and many, and for overdue work already sent.
- Checking off and sending work saves the same status and note as today.

Each screen is also checked by hand in day and night colors, at 320, 390, 768, and 1440px, by keyboard, and with VoiceOver.

## Risks

| Risk | Answer |
|---|---|
| The browser tests from PR #15 click buttons by their words. The welcome page doesn't affect them, but the app screens will | Each task updates the words those tests use and never removes a check |
| Capital I and small l look alike in the garden's reading font, which can trip up a new reader | Student text is large. You see it on the real page in task 3, before other screens follow |
| Night colors and app screens have been planned but not drawn | Task 2 shows the night colors, and task 3 stops after the student page |
| Between tasks 2 and 6, screens not yet redone have new colors on old layouts | Every task leaves the app usable |
| Route, dependency, `ParentGate.tsx`, and `LinkPill` changes need a person's review under `.macroscope/approvability.md` | Those pull requests say so and list what didn't change |
| A family dislikes the change | Each task can be undone by itself. No stored data changes |
