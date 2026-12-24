# Verification output

Run on 2026-12-23 against local Supabase, for the pull request description.

## check-backend.sh
```
ok: local Supabase API at http://127.0.0.1:54321
ok: 3 migrations applied, local matches database: 20261113000000,20261113000100,20261223000000
ok: .env.development.local points the app at local Supabase (npm run dev, not npm run preview)
```

## npm run db:seed, then check-rls.ts

The database already held seed data, so this did not exercise first-time creation. Counts are students|assignments|links.
```
before: 4|12|4
Local family ready: river@example.test
Local family ready: forest@example.test
after:  4|12|4
ok:   river@example.test sees only own students (2 rows)
ok:   river@example.test sees only own assignments (6 rows)
ok:   river@example.test sees only own assignment_links (2 rows)
ok:   river@example.test sees its seeded students and assignments
ok:   forest@example.test sees only own students (2 rows)
ok:   forest@example.test sees only own assignments (6 rows)
ok:   forest@example.test sees only own assignment_links (2 rows)
ok:   forest@example.test sees its seeded students and assignments
ok:   no students visible to both families
ok:   no assignments visible to both families
ok:   no assignment_links visible to both families
ok:   river@example.test cannot fetch forest@example.test's students by id
ok:   river@example.test cannot insert a student into forest@example.test's family
```

## Failed saves change nothing (throwaway family, then river and forest)
```

# A failed save changes nothing (every family row compared, including row versions)
ok:   last of 50 links rejected: rejected (23514), nothing changed
ok:   title too long: rejected (23514), nothing changed
ok:   no such student: rejected (23503), nothing changed
ok:   bad due date: rejected (22007), nothing changed
ok:   subject missing: rejected (23502), nothing changed
ok:   links not a list: rejected (P0001), nothing changed
ok:   links null: rejected (P0001), nothing changed
ok:   link is not an object: rejected (23502), nothing changed

# Connection killed halfway: details already updated in the transaction, links waiting on a lock
ok:   the edit is really paused inside the function
ok:   its database connection was killed
ok:   the app sees a failure (PGRST001), nothing changed

# A student submits while the edit is saving
ok:   moving it waited 1043ms for the submission, then was refused
ok:   the submission survived and the edit left no trace
ok:   an ordinary edit saves and the submission survives

# Seeded families
ok:   forest cannot edit river's assignment
ok:   forest cannot pull river's assignment to its own student
ok:   forest cannot edit river's student
ok:   river edited a "verified" assignment; status and review date kept
ok:   river changed a student's grade
ok:   none of forest's rows changed

all ok
```

## npm run test:supabase
```
 RUN  v5.1.2
 ✓ src/lib/edit.supabase.test.ts > editing an assignment (local Supabase) > replaces the details and links of a todo assignment and keeps everything else 50ms
 ✓ src/lib/edit.supabase.test.ts > editing an assignment (local Supabase) > replaces the details and links of a in_progress assignment and keeps everything else 33ms
 ✓ src/lib/pin.supabase.test.ts > parent PIN lockout (local Supabase) > locks on the fifth wrong try, not before 73ms
 ✓ src/lib/pin.supabase.test.ts > parent PIN lockout (local Supabase) > refuses the correct PIN while locked, and more tries do not change the lock 62ms
 ✓ src/lib/edit.supabase.test.ts > editing an assignment (local Supabase) > replaces the details and links of a submitted assignment and keeps everything else 36ms
 ✓ src/lib/edit.supabase.test.ts > editing an assignment (local Supabase) > replaces the details and links of a needs_changes assignment and keeps everything else 28ms
 ✓ src/lib/edit.supabase.test.ts > editing an assignment (local Supabase) > replaces the details and links of a verified assignment and keeps everything else 28ms
 ✓ src/lib/edit.supabase.test.ts > editing an assignment (local Supabase) > can clear the due date and every link 20ms
 ✓ src/lib/pin.supabase.test.ts > parent PIN lockout (local Supabase) > stays locked for five minutes, then accepts the correct PIN 58ms
 ✓ src/lib/edit.supabase.test.ts > editing an assignment (local Supabase) > changes nothing when one link is rejected 22ms
 ✓ src/lib/edit.supabase.test.ts > editing an assignment (local Supabase) > changes nothing when a link has no address 20ms
 ✓ src/lib/edit.supabase.test.ts > editing an assignment (local Supabase) > changes nothing when the links are missing 24ms
 ✓ src/lib/edit.supabase.test.ts > editing an assignment (local Supabase) > changes nothing when the title is too long 20ms
 ✓ src/lib/edit.supabase.test.ts > editing an assignment (local Supabase) > changes nothing when the title is empty 20ms
 ✓ src/lib/pin.supabase.test.ts > parent PIN lockout (local Supabase) > gives a full five tries again after the lock expires 79ms
 ✓ src/lib/pin.supabase.test.ts > parent PIN lockout (local Supabase) > resets the count after a correct PIN 71ms
 ✓ src/lib/edit.supabase.test.ts > editing an assignment (local Supabase) > changes nothing when the student does not exist 21ms
 ✓ src/lib/edit.supabase.test.ts > editing an assignment (local Supabase) > moves to another student while it is to do 22ms
 ✓ src/lib/edit.supabase.test.ts > editing an assignment (local Supabase) > refuses to move a in_progress assignment to another student, and changes nothing 28ms
 ✓ src/lib/edit.supabase.test.ts > editing an assignment (local Supabase) > refuses to move a submitted assignment to another student, and changes nothing 22ms
 ✓ src/lib/edit.supabase.test.ts > editing an assignment (local Supabase) > refuses to move a needs_changes assignment to another student, and changes nothing 28ms
 ✓ src/lib/pin.supabase.test.ts > parent PIN lockout (local Supabase) > locks only the family that made the wrong tries 68ms
 ✓ src/lib/pin.supabase.test.ts > parent PIN lockout (local Supabase) > cannot be read or cleared from the browser directly 45ms
 ✓ src/lib/edit.supabase.test.ts > editing an assignment (local Supabase) > refuses to move a verified assignment to another student, and changes nothing 32ms
 ✓ src/lib/pin.supabase.test.ts > parent PIN lockout (local Supabase) > refuses PIN calls from a signed-out visitor 11ms
 ✓ src/lib/pin.supabase.test.ts > parent PIN lockout (local Supabase) > lifts the lock when a freshly signed-in parent sets a new PIN (forgot-PIN route) 62ms
 ✓ src/lib/edit.supabase.test.ts > editing an assignment (local Supabase) > refuses to move an assignment the student is submitting at that moment 118ms
 ✓ src/lib/edit.supabase.test.ts > editing an assignment (local Supabase) > refuses a submission from a student's page that was open before the assignment moved 23ms
 ✓ src/lib/edit.supabase.test.ts > editing an assignment (local Supabase) > refuses a submission sent while the assignment is being moved 124ms
 ✓ src/lib/edit.supabase.test.ts > editing an assignment (local Supabase) > fails when the assignment was deleted in another tab 24ms
 ✓ src/lib/edit.supabase.test.ts > editing an assignment (local Supabase) > refuses another family's assignment, and changes nothing 32ms
 ✓ src/lib/edit.supabase.test.ts > editing an assignment (local Supabase) > refuses to move an assignment to another family's student, and changes nothing 27ms
 ✓ src/lib/edit.supabase.test.ts > editing an assignment (local Supabase) > refuses a signed-out visitor 51ms
 ✓ src/lib/edit.supabase.test.ts > editing a student (local Supabase) > changes the name, grade and color, and leaves their assignments alone 26ms
 ✓ src/lib/edit.supabase.test.ts > editing a student (local Supabase) > can clear the grade 22ms
 ✓ src/lib/edit.supabase.test.ts > editing a student (local Supabase) > changes nothing when the name is empty 21ms
 ✓ src/lib/edit.supabase.test.ts > editing a student (local Supabase) > changes nothing when the name is too long 22ms
 ✓ src/lib/edit.supabase.test.ts > editing a student (local Supabase) > fails when the student no longer exists 21ms
 ✓ src/lib/edit.supabase.test.ts > editing a student (local Supabase) > refuses another family's student, and changes nothing 23ms
 Test Files  2 passed (2)
      Tests  39 passed (39)
   Start at  17:28:07
   Duration  1.44s (tests 96%, import 3%)
```

## The same tests with the database function broken on purpose

Restored from the migration after each break.
```
a failed link step is ignored:
     × changes nothing when one link is rejected 27ms
     × changes nothing when a link has no address 25ms
      Tests  2 failed | 37 passed (39)
no row lock:
     × refuses to move an assignment the student is submitting at that moment 126ms
      Tests  1 failed | 38 passed (39)
restored:
      Tests  39 passed (39)
```

## Lint, demo tests, build
```
lint: clean
 Test Files  4 passed (4)
      Tests  22 passed (22)
build: passed
```
