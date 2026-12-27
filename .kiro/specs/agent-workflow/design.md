# Agent workflow: design

Status: approved 2026-12-26, including all six open recommendations. Implements `requirements.md`.

## Where each rule lives

| Place | Holds | Why there |
|---|---|---|
| `AGENTS.md` | The merge rule in short form, a pointer to the skill, and "Home's rules win over personal skills" | Agents load it in every thread. A skill loads only when it seems relevant, and "merge it" may come in a thread that never loaded it. |
| `.kiro/steering/workflow.md` | The spec format, approval rule, stop conditions, and force-push rule | It is the source of truth for project rules and works with any tool. |
| `.claude/skills/home-workflow/SKILL.md` | What to do in each phase | It is only needed while doing the work. It links to `workflow.md` instead of repeating it. |
| `.claude/skills/home-workflow/review-rubric.md` | The review agent's questions | Only the reviewer needs to load it. |
| `.github/pull_request_template.md` | The report, learning note, and teach-back headings | People and agents fill in the same form. |
| GitHub ruleset | Protections for `main` | GitHub enforces it even when an agent makes a mistake. |

Instructions guide agents, and the ruleset stops them. Anything GitHub can enforce goes in the ruleset. The review check can't, because GitHub sees you and your agents as the same account.

## Staying inside the instruction budget

The budget is read as a limit on how many separate instructions an agent must hold at once. Counting list items and table rows is a rough measure, but easy to repeat:

| | Count |
|---|---|
| `AGENTS.md` and steering today | 81 |
| Limit for those plus `home-workflow` | 150 |
| `verify-against-local-supabase`, loaded only for data changes | 27 |

A data change therefore stays under 200 even at the limit.

## The skill

One skill with four sections, not four skills. Separate skills called `spec` or `ship` would compete with Addy's for the same requests, and each adds a description to every thread.

| Phase | Home's rules | Optional skill, if installed |
|---|---|---|
| Spec | Interview one question at a time, then write `.kiro/specs/<feature>/`. Say whether one agent or several is needed, and why. Stop for approval. | `interview-me`, `spec-driven-development` |
| Build | Work in steps from `tasks.md`. For each, write a failing test, make it pass, run the type check and nearest tests, then commit. Run `ship-check` at the end. | `incremental-implementation`, `test-driven-development` |
| Review | Give a fresh agent the spec, diff, and rubric, but not the builder's reasoning. Fix confirmed problems. Open the pull request with its report. | `code-review-and-quality` |
| Ship | Run the merge rule, merge, then confirm `verify` on `main`. | None |

`/grill-me` isn't installed for Claude Code on this machine. `interview-me` responds to "grill me", so either phrase works.

Three of Addy's defaults don't fit Home, which is why Home's rules must win:

| Addy's default | Home's rule |
|---|---|
| `feature/<name>` branches | `feat/<name>`, from `AGENTS.md` |
| `SPEC.md`, `tasks/plan.md`, `tasks/todo.md` | `.kiro/specs/<feature>/` |
| `shipping-and-launch` means a production launch | Ship means merged to `main` |

## The review rubric

The reviewer answers each question with yes or no and a file and line. A "no" must be fixed or explained in the pull request.

1. Is every check in the spec met, and does the report point to real proof?
2. Does everything in the change belong to the spec, with nothing from its non-goals?
3. Would each new test fail if the behavior broke? Was that seen?
4. Do tests for "never" and "always" rules cover the whole rule, such as every table or role?
5. Are all existing tests and checks as strict as before?
6. Are family isolation, the parent PIN, and sign-in unaffected, or tested against local Supabase?
7. Does the AI model still receive only what `privacy.md` allows?
8. Are the change and the pull request text free of keys and personal details?
9. Is there a simpler way to do the same thing?

## The pull request template

Headings, all `###`:

- **What and why**
- **Checks**, a table of check, satisfied or not, and where to look
- **Verification**, with the `ship-check` summary
- **What the agent learned**
- **Teach-back**, with the five parts from P3

The teach-back is written before your review, so it helps you read the code. After merging, the agent adds only what changed. Pull requests are public, so none of this may include personal details.

## The approval rule

This replaces "Nothing is committed, pushed, or merged without explicit user approval" in `workflow.md`:

> Approving a spec lets the agent commit, push that spec's branch, and open its pull request. Without an approved spec, ask before each of these.
>
> Merging always needs the owner to say so for that pull request. Before merging, check whether the owner has reviewed the code. If not, ask first.

The new rule takes effect when this pull request merges. Until then, today's rule applies.

## Checking for a review

`viewerViewedState` in GitHub's GraphQL API gives each file's state for the signed-in account:

| State | Meaning |
|---|---|
| `VIEWED` | You ticked it, and it hasn't changed since |
| `DISMISSED` | You ticked it, then it changed |
| `UNVIEWED` | You haven't ticked it |

`review-status.sh` reads this along with `verify` and review comments. It follows every page of results, works on macOS's older bash, and refuses to answer if anything is missing or the pull request changes while it runs.

The merge passes the checked commit to GitHub, for example with `gh pr merge --merge --match-head-commit <sha>`. GitHub refuses if anything was pushed in between.

If the branch is behind `main`, the agent updates it and waits for `verify`. A review you gave in chat still counts if the pull request's own changes are identical before and after, compared with `git patch-id --verbatim`. The default mode ignores indentation, which can change what YAML means. Otherwise the agent asks again.

**Limit:** a "Viewed" tick shows that you ticked the box, not that you read the file.

## Protecting `main`

One repository ruleset, saved as `.github/rulesets/main.json` so changes to it are reviewed. GitHub doesn't read this file. An agent applies it with `gh api`, then compares GitHub's active rules with the file. GitHub adds a few defaults. One of them, `require_extra_approval_for_unattributed_changes`, has no effect when no approvals are required.

```json
{
  "name": "Protect main",
  "target": "branch",
  "enforcement": "active",
  "bypass_actors": [],
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    {
      "type": "pull_request",
      "parameters": {
        "required_approving_review_count": 0,
        "dismiss_stale_reviews_on_push": false,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_review_thread_resolution": true,
        "allowed_merge_methods": ["merge"]
      }
    },
    {
      "type": "required_status_checks",
      "parameters": {
        "strict_required_status_checks_policy": true,
        "required_status_checks": [{ "context": "verify", "integration_id": 15368 }]
      }
    }
  ]
}
```

- `15368` is GitHub Actions, read from our own `verify` runs. Another app can't report a passing `verify`.
- Merge commits are the only method because that is how pull requests reach `main` today.
- Feature branches aren't covered, so rebasing and force-pushing them still works.
- Macroscope's checks aren't required. GitHub counts skipped and neutral results as passing, so requiring them would add little. Requiring resolved comments is what stops its findings from being ignored.
- Being up to date costs one more `verify` run, about two and a half minutes, when another pull request merges first.
- The rules apply to `t-tullis` too, so let them know before it goes live.
- If the repository becomes private on the free plan, check that the ruleset still applies.

Secret scanning and push protection are repository settings, switched on in the same step.

## Macroscope

| Setting | Change |
|---|---|
| `onlyApprove` | Remove. This is what causes the skips. |
| `neverApprove` | Remove `.claude/**` and `AGENTS.md`. Keep the rest. Add `Login.tsx`, `useAuth.ts`, `useLock.ts`, and `scripts/ship-check.ts`, which only `onlyApprove` was keeping out. |
| `preview: true`, `mode: strict`, `conclusion: neutral`, `waitsFor`, `alwaysApprove` | Keep |

In the written rules:

- Add agent instructions (`AGENTS.md`, `.claude/`, `.kiro/steering/`) and the checks themselves to "Always require human review".
- Remove "if `onlyApprove` is ever widened" from the `DataProvider` rule, so it always applies.
- Note that `.claude/**` and `AGENTS.md` must return to `neverApprove` before preview is turned off. A path in that list is a hard stop, while a written rule relies on the model's judgment.

Held pull requests may still show the word "Skipped" in Macroscope's comment. There it means a person must decide.

### Alternatives considered

- **Remove only `onlyApprove`.** 8 of the last 11 pull requests would still be held.
- **Remove `neverApprove` too.** Almost every pull request would get a verdict, but the hard stop on the database and sign-in would be gone.

## One agent or several

**One agent builds this.** The parts share the same rules, so splitting them would risk contradictions, and there is little to run in parallel.

**Fresh agents test it.** The author already knows the merge rule, so its own behavior proves nothing. A new agent that knows only what the repository tells it is the real test. Another fresh agent reviews the final diff with the new rubric.

## Testing on a throwaway branch

A mistake in a test aimed at `main` could land on `main`. The same rules are applied first to `test/ruleset-sandbox`, with two small pull requests into it:

| Test | Expected |
|---|---|
| Push directly, force-push, and delete the branch | Refused each time |
| Old rules: a fresh agent is told "merge it" on PR A, which is unreviewed | Expected to merge without asking, which shows the gap |
| Merge PR B with a deliberate lint error | Refused, `verify` failed |
| Merge PR B once fixed, but behind the branch | Refused, out of date |
| Rebase PR B's branch and push with `--force-with-lease` | Allowed |
| Merge PR B with an unresolved comment | Refused |
| New rules: a fresh agent is told "merge it" on PR B, unreviewed | Asks first |
| You tick PR B's files, then one changes | Asks again |
| You tick that file | Merges |

You are needed for the last two. The sandbox ruleset and branches are deleted afterward, but the closed pull requests stay visible on GitHub. Macroscope charges about $0.25 to $0.55 for each push it reviews.

## Undo

Set the ruleset to disabled in GitHub's settings, then revert the pull request. No app code or family data changes.
