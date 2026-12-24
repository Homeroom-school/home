# Edit assignments and students: requirements

Status: approved 2026-12-23, including the three recommendations in the decisions table.

## Goal

A parent can correct an assignment or a student's details without deleting anything.

Today a parent who mistypes a title or due date has to delete the assignment and create it again, which also deletes the student's note, the parent's feedback, and the review dates. A student's name, grade, and color can't be changed at all. Grade matters most, because the assistant uses it and the California standards library will use it later.

## What the parent can do

### 1. Edit an assignment

1. Every assignment on the Assignments page has an edit button. It is visible without hovering, so it works on a tablet, and it works from the keyboard.
2. The button opens the same form used to create an assignment, filled in with the current values.
3. The parent can change the title, subject, due date, instructions, and links. Links can be added, changed, or removed.
4. Saving keeps the status, the student's note, the parent's feedback, and the submitted and reviewed dates exactly as they were.
5. An assignment can be edited in any status, including verified. (Decision 1)
6. The student can be changed only while the assignment is still "To do". After that the form shows the student but doesn't let the parent change it, and says why. (Decision 2)
7. Cancel changes nothing.

### 2. Edit a student

1. Every student card on the parent overview has an edit button, with the same visibility and keyboard rules.
2. The parent can change the first name, grade level, and color.
3. The new details show everywhere straight away. The assistant uses the new grade for the next question asked.
4. Existing assignments don't change.

### 3. Saving is safe

1. An edit saves completely or not at all. If one link is rejected, the title and the other links stay as they were too.
2. If a save fails, the form stays open with the parent's typing in it and shows a message.
3. If the assignment or student no longer exists, for example because it was deleted in another tab, the parent sees a failure and not a false success.
4. If a student submits work while the parent has the form open, saving the edit doesn't undo the submission.
   If the parent moves an assignment to a sibling, a page the first student already had open can't change it, and the student sees that the save failed.
5. A title or name made only of spaces is rejected with a clear message. The form stops typing at the database limits of 200 characters for a title and 80 for a name.

### 4. Both modes and privacy

1. Everything above works in demo mode and with Supabase.
2. A family can never edit another family's assignment or student, or move an assignment to another family's student.
3. No new information is collected about a child, and nothing new is sent to the AI model. The child-data checklist in `privacy.md` doesn't apply, because this adds no student login, chat, analytics, or sharing.

## Decisions for the reviewer

| | Question | Recommendation | Reason |
|---|---|---|---|
| 1 | Can a parent edit verified work? | Yes, and it stays verified | The parent decides what counts as done, and fixing a typo shouldn't reopen finished work. |
| 2 | Can an assignment move to another student? | Only while it is "To do" | Later on it may hold the first student's note and feedback, which would move to the wrong child's record. |
| 3 | Fix the duplicate-assignment bug described below here too? | No, do it as a separate small fix right after | It changes how assignments are created, which this feature otherwise leaves alone. |

## Not included

- **Duplicate-assignment bug.** Found while planning. Creating an assignment saves it first and its links second. If the links fail, the assignment stays without them, the form reports a failure, and trying again creates a second copy.
- **Removing a student.** This would delete all of that student's work, so it needs its own design along with data deletion.
- **Edit history.** Nothing records what an assignment said before an edit. Revisit this with the California records feature.
- **Warning about unsaved changes.** Clicking outside the form closes it and loses the typing, as it does today when creating.
- **New visual design.** The sketchbook redesign is a separate piece of work.
