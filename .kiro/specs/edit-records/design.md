# Edit assignments and students: design

Status: approved 2026-12-23. Implements `requirements.md`.

## Data interface

Two new methods on `Api` in `src/lib/types.ts`, implemented in `api.supabase.ts` and `api.demo.ts` and exposed through `DataProvider` and `useData`:

```ts
/** The fields a parent fills in. Every one is sent, so a cleared field is saved as empty. */
export type AssignmentDetails = Required<NewAssignment>

updateAssignmentDetails(id: string, details: AssignmentDetails): Promise<void>
updateStudent(id: string, details: NewStudent): Promise<void>
```

`updateAssignment` remains the only way to change status, notes, and feedback. It gains an optional `studentId`, which the student page always sends (added 2026-12-23 after the security review, with approval). The save fails if the assignment no longer belongs to that student. Without it, a student page left open while the parent moved a "To do" assignment to a sibling could submit it, and the note landed on the sibling's record. The student page shows a message when a save fails; before, it showed nothing.

### Alternative considered

Widening `AssignmentPatch` so `updateAssignment` also takes the title, links, and other details. Rejected for two reasons. One method would do two jobs, so an edit could change a status by accident. Links live in a second table, so it would still need several requests that can fail halfway.

## Database

One new migration, `supabase/migrations/20261223000000_update_assignment_details.sql`. It adds a function and changes no tables or existing rows.

```sql
create function public.update_assignment_details(
  p_assignment_id uuid,
  p_student_id    uuid,
  p_title         text,
  p_subject       text,
  p_instructions  text,
  p_due_date      date,
  p_links         jsonb   -- [{ "label": "...", "url": "..." }], in display order
) returns void
language plpgsql
security invoker
set search_path = ''
```

In one transaction, the function:

1. Selects the assignment `for update` and raises an error if the caller can't see it.
2. Raises an error if the student changes and the status isn't `todo`.
3. Updates the six detail columns. It never writes status, notes, feedback, or review dates.
4. Deletes the assignment's links and inserts the new list with positions starting at 0.

Any error rolls back all four steps.

- **Family isolation.** `security invoker` runs the function as the signed-in parent, so the existing row-level security applies. The existing composite foreign key rejects a student from another family.
- **Access.** `execute` is revoked from `public` and `anon` and granted to `authenticated`, like the PIN functions.
- **Student submits during an edit.** The function doesn't write status, so the submission survives. The row lock makes the check in step 2 use the latest status.
- **Two parent tabs.** The last save wins.
- **Link ids change on every save.** App code uses them only as React list keys. One local side effect is that running `npm run db:seed` after editing a seeded assignment adds its original link back.

`updateStudent` changes one row, so it needs no function. It uses `.update(details).eq('id', id).select('id').single()`, which fails when no row matches. A plain update would report success.

## Demo mode

`api.demo.ts` applies the same rules: replace the links, keep the lifecycle fields, throw if the record is missing, and throw if a started assignment changes student. It doesn't copy the database's checks on URL format or text length, because the form handles those first.

## Screens

- **`AssignmentForm`** takes an optional `assignment`. When present, the fields start filled in, the button says "Save changes", and the student field is disabled with a short reason unless the status is `todo`.
- **`StudentForm`** takes an optional `student` in the same way.
- **Unknown values.** If a saved subject or grade isn't in the app's list, the form adds it as an option so that opening and saving doesn't change it.
- **`ParentAssignments`** gets an edit button beside delete and a second `Modal`.
- **`ParentOverview`** gets an edit button on each student card and a second `Modal`.
- **Labels.** Buttons name their target, for example "Edit Fractions practice".

Both forms use the existing shared fields and buttons, so they should pick up most of the sketchbook redesign when it lands. `ParentOverview.tsx` is likely to conflict with that branch, so the change there stays small.

## Testing

| What | Where |
|---|---|
| Editing replaces details and links and keeps lifecycle fields; missing records and moving started work are rejected | `src/lib/api.demo.test.ts` |
| The same, plus a rejected link rolls back the whole edit, and one family can't edit another's records or use its students | new `src/lib/edit.supabase.test.ts` |
| A student submitting while the parent moves the assignment, in either order. One save is held open in the database so they collide every time | `src/lib/edit.supabase.test.ts` |
| Forms, keyboard use, and a narrow screen | by hand, in demo mode and against local Supabase |

The project has no component test library, and this feature doesn't add one. The throwaway-family helpers inside `pin.supabase.test.ts` move to a shared file so both Supabase tests can use them. These files run in Node, so they get their own `tsconfig.supabase-test.json` and the browser code still can't use Node types. The PIN tests' assertions don't change.

## Release and undo

Apply the migration before releasing the app code that calls it. To undo, revert the app code. The unused function can stay until a later migration drops it.
