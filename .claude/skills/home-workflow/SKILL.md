---
name: home-workflow
description: Use for any change to Home, from idea to merge. Covers the four phases (spec, build, review, ship) and what to do when the owner says "approved", "open the PR", or "merge it". Start here for new features, bug fixes, and changes to rules or CI.
---

# Home workflow

`.kiro/steering/workflow.md` holds the rules: what each approval allows, the
merge rule, and when to stop and ask. Read it first. This file says what to do
in each phase, and needs nothing installed outside this repository.

If you have Addy Osmani's `agent-skills`, the skills named below can help. Where
they differ, follow Home: branches are `feat/...`, specs live in
`.kiro/specs/<feature>/`, and "ship" means merged to `main`.

## 1. Spec

Optional help: `interview-me`, `spec-driven-development`.

1. Interview the owner, one question at a time, each with your best guess. Stop
   when you can state what they want and they agree. Skip it if they already
   gave you the decisions.
2. Write the spec as `workflow.md` describes. Number the checks so the pull
   request can report on each one.
3. Explain in plain English what you're solving, which tools you'll use, and
   whether it needs one agent or several, with reasons.
4. Stop. Building starts after the owner approves.

## 2. Build

Optional help: `incremental-implementation`, `test-driven-development`.

1. Take one step from `tasks.md` at a time. Write a test and see it fail, make
   it pass, then run the type check and the nearest tests. Commit, then start
   the next step.
2. If the change touches data, follow the `verify-against-local-supabase` skill.
3. When every step is done, run `npm run ship-check` and fix what it finds.

## 3. Review

Optional help: `code-review-and-quality`.

1. Unless the change is docs only, have a fresh agent review it. Give it the
   spec, the diff, the drafted report, and [review-rubric.md](review-rubric.md).
   Leave out your own reasoning. Rules for agents (`AGENTS.md`, steering,
   skills) are not docs.
2. Confirm each finding against the code. Fix the real ones and run
   `npm run ship-check` again.
3. Open the pull request with every heading in
   `.github/pull_request_template.md` filled in. It is public, so leave out keys
   and personal details.
4. Once `verify` passes and comments are handled, ask the owner to review the
   code. Then stop. If they say they reviewed it, note which commit.

## 4. Ship

When the owner says "merge it", follow the merge rule in `workflow.md`:

1. Run `.claude/skills/home-workflow/scripts/review-status.sh <pr>`. It prints
   the commit it checked, the state of `verify` and review comments, and the
   files the signed-in GitHub account hasn't viewed. It changes nothing.
2. If the branch is behind `main`, update it, wait for `verify`, and go back to
   step 1. The old result doesn't cover the new commit.
3. If anything is `NO`, or the script couldn't check, follow the merge rule
   instead of merging. If the owner said in chat that they reviewed an earlier
   commit, that still counts only when
   `git fetch origin && git diff origin/main...<commit> | git patch-id --verbatim`
   prints the same first value for that commit and this one.
4. Merge the checked commit:
   `gh pr merge <pr> --merge --match-head-commit <commit>`. If GitHub refuses,
   fix the cause. Never bypass it or change the protections.
5. Confirm `verify` passes on `main`, then tell the owner anything that has
   changed since the teach-back in the pull request.
