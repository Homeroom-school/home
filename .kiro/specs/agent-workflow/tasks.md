# Agent workflow: tasks

Status: approved 2026-12-26, including all six open recommendations.

Finish and check each step before starting the next.

Approving the spec allows the sandbox branches, pull requests, and ruleset in step 4. Committing, pushing, and merging this change itself still needs a yes each time, because the new rule isn't in force yet.

## 1. Rules

- [x] Update `workflow.md` with the spec format, approval rule, stop conditions, and force-push rule.
- [x] Add the short merge rule, the skill pointer, and the precedence line to `AGENTS.md`.
- [x] Update `structure.md` and `.kiro/specs/README.md`.

Done when each rule is stated in full in one place only (W2, W4, W5).

## 2. Skill, rubric, and template

- [x] Write `home-workflow/SKILL.md` and `review-rubric.md`.
- [x] Add `.github/pull_request_template.md`.
- [x] Run the review check on a merged pull request and compare it with GitHub.
- [x] Count the instructions, and confirm no step needs a personal skill.

Done when the count is 150 or less (W1, W3, P1 to P4).

## 3. Macroscope

- [x] Update `.macroscope/approvability.md`.

Done when the lists and written rules match the design (A2, A3).

## 4. Sandbox

- [x] Add `.github/rulesets/main.json`.
- [ ] Create the sandbox branch and ruleset, and run every test in the design's table. Only the two that need the owner's ticks remain.
- [ ] Ask the owner to tick the files on PR B.
- [ ] Record what happened in each test, including any surprise.
- [ ] Delete the sandbox ruleset and branches.

Done when every forbidden action was refused and the fresh agent asked first (M1 to M5, G1 to G5). If the old rules also made the agent ask, record that.

## 5. Review

- [ ] Run `npm run ship-check` (B1, B2).
- [x] Have a fresh agent review the diff with the new rubric. Fix confirmed problems.
- [ ] Ask for approval to commit, push, and open the pull request, using the new template.
- [ ] Confirm `verify` passes. The owner reviews the code.

## 6. Ship

- [ ] Once the owner says "merge it" and the review check passes, apply the ruleset to `main` and turn on secret scanning and push protection.
- [ ] Confirm GitHub's active rules match `main.json`.
- [ ] Merge through the new rules, then confirm `verify` passes on `main`.
- [ ] Give the teach-back in chat, with anything that changed since the pull request opened.

## 7. After the trial run

- [ ] Confirm Macroscope gave a verdict on the next pull request that touches no held file (A1).
