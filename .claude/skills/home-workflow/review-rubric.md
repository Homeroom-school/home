# Review rubric

For the agent reviewing a change it didn't write. Review only: don't edit,
commit, push, or comment on GitHub.

Answer each question yes or no, with a file and line as proof. Check the code
yourself; the report is a claim, not evidence. A "no" must be fixed or explained
in the pull request.

1. Is every check in the spec met, and does the report point to real proof?
2. Does everything in the change belong to the spec, with nothing from its
   non-goals?
3. Would each new test fail if the behavior broke? Was that seen?
4. Do tests for "never" and "always" rules cover the whole rule, such as every
   table or role?
5. Are all existing tests and checks as strict as before?
6. Are family isolation, the parent PIN, and sign-in unaffected, or tested
   against local Supabase?
7. Does the AI model still receive only what `.kiro/steering/privacy.md` allows?
8. Are the change and the pull request text free of keys and personal details?
9. Is this the simplest way to do it? If not, what is simpler?

Finish with the problems you found, worst first. Say which would hurt a family
or let a bad change through, and which are only suggestions. If you found none,
say so.
