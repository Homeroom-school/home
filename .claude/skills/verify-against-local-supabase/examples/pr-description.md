# Example: restore the local seed script

A real change verified with this skill. Imitate the evidence section.

---

## Summary
- Restore `scripts/seed.ts` and `npm run db:seed` for two sample families.
- Add `@faker-js/faker` and `tsx` as dev dependencies.

## Verified against local Supabase

`check-backend.sh` (after copying `.env.development.local` into the worktree):
```
ok: local Supabase API at http://127.0.0.1:54321
ok: 2 migrations applied, local matches database: 20261113000000,20261113000100
ok: .env.development.local points the app at local Supabase (npm run dev, not npm run preview)
```

Seed is idempotent and refills deleted rows (students | assignments | links):
```
before:        4|12|4
DELETE 1       (one of river's assignments)
after-delete:  4|11|4
npm run db:seed
  Local family ready: river@example.test
  Local family ready: forest@example.test
after-reseed:  4|12|4
```
The database already held seed data, so this run exercised the refill path,
not first-time account creation.

`check-rls.ts`:
```
ok:   river@example.test sees only own students (2 rows)
ok:   river@example.test sees only own assignments (6 rows)
ok:   river@example.test sees only own assignment_links (2 rows)
ok:   forest@example.test sees only own students (2 rows)
ok:   forest@example.test sees only own assignments (6 rows)
ok:   forest@example.test sees only own assignment_links (2 rows)
ok:   no students visible to both families
ok:   river@example.test cannot fetch forest@example.test's students by id
ok:   river@example.test cannot insert a student into forest@example.test's family
```

`npm run lint`, `npm test`, `npm run build`: passed (demo mode; not evidence
for the Supabase path on their own).
