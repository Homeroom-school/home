# Agent workflow: requirements

Status: approved 2026-12-26, including all six open recommendations. This is setup PR 2 of the agent workflow plan. Setup PR 1 is `ship-check`.

## Intent

You make the decisions and agents do the work between them. An agent can take a change from approved spec to a pull request that is quick to review, and nothing reaches `main` untested, or unreviewed without you knowing it.

It works for anyone on the project. `t-tullis` gets the same workflow from the repository alone, with no personal skills installed.

### The problem today

Checked on GitHub on 2026-12-24, and again on 2026-12-26 for the first and last points:

- **`main` has no protection.** Anyone with write access can push to it directly, or merge while `verify` is failing.
- **"Merge it" doesn't check for a review.** None of the three pull requests sampled (11, 15, and 17) has a review or a file marked as viewed on GitHub. You may have read the code elsewhere, but an agent can't tell.
- **The workflow lives in chat.** You re-explain it in each new thread.
- **Macroscope's approvability check never gives an opinion.** It has been skipped on all ten pull requests since PR 8, which added our `onlyApprove` list. That list tells Macroscope to quit if any changed file is off it.

### The workflow

One repository skill, `home-workflow`, with four phases named after Addy Osmani's `agent-skills`:

| Phase | What happens | Ends when |
|---|---|---|
| **Spec** | A short interview, then a spec saying what success looks like, what must not break, and what is out of scope | **You** approve it |
| **Build** | One small step at a time, each tested before the next | `npm run ship-check` passes |
| **Review** | A fresh agent checks the change against a written rubric. The pull request opens with its report. | **You** have reviewed the code |
| **Ship** | **You** say "merge it", and the merge rule below runs | `verify` passes on `main` |

"Ship" means merged to `main`, because Home isn't hosted anywhere yet.

## Checks

Each check is reported in the pull request as satisfied or not, with where to look.

### Workflow

- **W1.** An agent in a new thread follows the four phases without pasted instructions, using only files in the repository.
- **W2.** Home's rules win when a personal skill disagrees, for example on branch names or where specs are saved.
- **W3.** `AGENTS.md`, the steering files, and the new skill together stay within 150 instructions. They hold about 81 today, counting list items and table rows.
- **W4.** New specs use Intent, Checks, and Non-goals, and leave the how to the agent. Agents may change the design and task list without asking, as long as the approved requirements still hold.
- **W5.** Tests for a rule that must always hold cover the whole rule, not one example. "No family can read another family's rows, in any table" is a rule. "River can't see Forest's math homework" is an example.

### Pull requests

- **P1.** Every pull request lists each check from its spec as satisfied or not, with the file or test that shows it.
- **P2.** Every pull request has a short note on what the agent learned. A lesson that should outlast it is proposed as a change to the rules.
- **P3.** Every pull request ends with a teach-back: what happened under the hood, the important decisions, what went wrong, how the solution was verified, and **two** engineering concepts to remember.
- **P4.** The review agent confirms the report against the code instead of trusting it.

### Merging

When you say "merge it":

- **M1.** The agent never merges if `verify` hasn't passed on the latest commit or a review comment is unresolved.
- **M2.** The agent never merges code you haven't reviewed without asking first. It lists the files you haven't viewed and asks whether to wait or merge anyway. Either of these counts as reviewed:
  - Every changed file is marked **Viewed** on GitHub. GitHub clears that mark when a file changes.
  - You said in the conversation that you reviewed it, and the changes are the same as when you said it.
- **M3.** The agent merges only the exact commit it checked. "Merge it" covers one pull request, once.
- **M4.** If you choose to merge anyway, the agent says so in a comment on the pull request.
- **M5.** Agents never mark files as viewed, submit reviews, or claim a review on your behalf.

### GitHub protections for `main`

- **G1.** Nothing reaches `main` except through a pull request.
- **G2.** Nothing merges unless `verify` passed, reported by GitHub Actions, on a branch that is up to date with `main`.
- **G3.** Nothing merges with an unresolved review comment.
- **G4.** `main` can't be force-pushed or deleted.
- **G5.** Nobody is exempt, including admins. An admin can still switch the protection off in an emergency.

### Macroscope

- **A1.** Approvability gives a verdict on ordinary pull requests instead of being skipped.
- **A2.** Changes to the database, sign-in, the parent PIN, the AI function, or CI are always held for a person.
- **A3.** It stays in preview, so it advises and never approves.

### What must not break

- **B1.** `npm run ship-check` and `verify` check everything they check today.
- **B2.** No app code, migration, or family data changes.

### How we'll know

- Each protection is seen to refuse the action it forbids, on a throwaway branch, before it is applied to `main`.
- Fresh agents are told "merge it" on an unreviewed test pull request, once under today's rules and once under the new ones. Under the new ones it must ask first.
- It asks again when a file changes after you viewed it, and merges once everything is viewed.

A1 can only be confirmed later. Macroscope always holds a pull request that edits its own rules, **so this pull request will still not get a verdict**. The trial run after it is the real test.

## When the agent stops

It always stops for the three things marked **You** above. In between, it stops only when:

1. The same failure survives three different fixes.
2. The spec is wrong, or the work needs something the spec doesn't cover.
3. The only way to pass is to weaken, skip, or delete a test or check.
4. The next step can't be undone, such as deleting data or resetting a database.
5. It needs something the approved spec doesn't mention: a new dependency, a cost, a GitHub setting, or a change to what is collected about children or sent to the AI model.
6. It needs a password, key, or account that only you have.

When it stops, it says what happened, what it tried, and what it recommends.

**Force-pushing:** allowed only with `--force-with-lease`, only on the task's own feature branch, and only after a rebase. Never on `main` or a branch someone else has pushed to.

## Non-goals

- **Automatic merging.** Every merge still needs you to say so.
- **A separate GitHub account for agents.** It is the only way GitHub itself could enforce your review. Until then, M1 to M5 are instructions agents follow, not a lock.
- **Copying Addy's skills into the repository.** Agents may use them when installed, but nothing depends on them.
- **A property-testing library.** W5 can be met with the tools we have. Adding one is a separate decision.
- **A CI check on pull request wording.** The review agent checks the report.
- **Rewriting the `verify-against-local-supabase` skill.** The ship-check design planned it for this pull request, but it should be its own change.
- **The duplicate-assignment bug.** It is the trial run of this workflow.

## Decisions

### Settled on 2026-12-26

- Use Addy's phase names instead of `spec-to-merge`, with short, self-contained repository rules.
- Allow force-pushing as described above.
- Use Intent, Checks, and Non-goals for specs, starting with an interview.
- Include the checks report, the learning note, and the teach-back in every pull request.
- `full send` is gone, so no skill skips the merge rule.

### Accepted with the spec on 2026-12-26

| | Question | Recommendation | Reason |
|---|---|---|---|
| 1 | After you approve a spec, may the agent commit, push its own branch, and open the pull request without asking? | Yes | Your review happens on the pull request, so it has to exist first. None of this touches `main`. The repo is public, though, so pushed code is visible right away. |
| 2 | Are the six stop conditions right? | Yes | They cover the cases where carrying on could waste time, cause damage, or make a decision that is yours. |
| 3 | Which pull requests get the review agent? | All except docs-only ones | It is what makes the report trustworthy. `AGENTS.md`, steering, and skills don't count as docs, because they change how agents behave. |
| 4 | Should GitHub require an approving review? | Not yet | Agents use your GitHub account, and GitHub doesn't let authors approve their own pull requests. Requiring one would mean `t-tullis` has to approve everything. |
| 5 | Shorten Macroscope's `neverApprove` list by removing `.claude/**` and `AGENTS.md`? | Yes | Of the last 11 pull requests, 3 would get a verdict with only `onlyApprove` removed, and 6 with this change too. Each verdict costs 30 credits, about $0.30. |
| 6 | Turn on GitHub's secret scanning and push protection? | Yes | Both are off. They block a push that contains a recognized key, which matters more if agents push without asking. |
