---
name: full-send
description: Trigger this if the user says 'full send'.
---

# Full Send

If the user triggered this, it's because they are not watching this thread, and
they want you to complete the work end-to-end autonomously. Your updates and
your final message go unread until long after you stop. You own the work from
its current state to a merged PR.

If the user did not explicitly request "full send" in some clear way, do not
assume full autonomy. If they did, everything below applies.

The user grants you permission to:

- Merge the PR once the merge gate passes.
- Force-push the PR's own branch with `--force-with-lease` after a rebase.
- Use the test methods that Proof needs, without asking first.

## Testing permission

A "full send" request is the permission. If a project file or other
instruction says to ask before a test method, or to leave testing to the
user, this request replaces that rule for this task.

That includes ask-first rules for computer use, browser automation,
simulators and devices, running the app or a dev server, screenshots, and
visual checks. Use the method that gives direct proof. List it in the
report.

Rules about how to test still apply. Follow rules that name the correct
command, fixture, or check. This permission only removes the ask-first or
leave-it-to-the-user step. It does not override a repo's keep bar for
permanent CI tests. If a preferred method cannot prove the change, use a
gated method under this permission.

It covers only the tests needed for this task. It does not add permission
for the steps under "Asking the user", such as production changes or data
deletion. It also does not bypass a harness or system approval prompt if
one appears.

## Steps

1. **Finish the change.** Complete the goal from the user's request with the
   smallest change that works. Fix the case that happened, not every case
   that could. If you are on the default branch, create a branch first.
2. **Prove it.** Get proof for every change you made. See "Proof".
3. **Get feedback.** Use the `review-loop` skill with one reviewer, then
   the `council` skill on the resulting diff. See "Feedback".
4. **File the PR** with the `file-pr` skill. Rebase onto the latest default
   branch first. Include a brief Verification note showing how you proved the
   change (`Tests kept: none` is fine when no permanent test cleared the bar).
5. **Babysit the PR** with the `babysit-pr` skill. Fix real findings and CI
   failures. Get proof for each fix before you push it.
6. **Merge** when the merge gate passes.
7. **Report** in your final message: the PR link, the merge commit, your proof,
   and each decision you made for the user.

Stay active from step 1 to step 7. If you end your turn while checks or bots are
pending, the work stops, because nobody will prompt you again. Wait with the
watcher from `babysit-pr`, so something wakes you when the PR changes. In T3
Code that is `watch_pull_request`. If you stop before the merge, call
`unwatch_pull_request` first.

## Proof

Proof is evidence you observed yourself in this session: command output, a
reproduction, a screenshot. Use the most direct proof the change allows:

- Reproduce the original failure, apply the fix, then watch the same
  reproduction pass.
- Run the checks that the repo's CI runs (typecheck, lint, tests).
- Proof is not automatically a permanent CI test. A temporary test that fails
  before the fix and passes after is valid proof; delete it before committing
  unless it clears the repo's testing bar (or, if the repo has none, guards a
  realistic user-facing regression that types, lint, and existing tests miss).
  Record ephemeral proof in the PR Verification note (`Tests kept: none` is
  fine).
- For UI and runtime behavior, run the app and look at the change. Green mocked
  tests do not prove that the user experience works. Attach screenshots to the
  PR when they help and you have a way to upload them.

When you cannot find a way to prove a change, you do not have full confidence.
Ask the council for another test and run it yourself. A vote cannot replace
proof. If proof remains impossible, the task stays blocked. Follow
"Asking the user" only if a person can supply what you need.

## Feedback

Use the seats of each skill unless the user names others. Use the same
council for reviews and decisions. In Patrol, the playbook replaces the
feedback step with its review rule, limits and owner gates.

Each council seat must give the same diff at least **9.0/10** in one
round. Never average scores. Exclude seats at a usage limit as `council`
directs. Block approval if no seats remain or any remaining score is missing.

Give each seat the diff and your proof. Ask it to name the defect and
give evidence for any score below the threshold. Fix real findings and
prove the fixes. Send fixes or new evidence for another review.

Allow **10 council review rounds** by default. Use the user's grade and
round limit when given. "Regardless of iteration count" removes the limit.
Count rounds across fixes until the review passes. A patch change after
approval starts a new count. A decision about a blocker does not count as
a review.

If you cannot supply a fix or new evidence, consult the council under
"Decisions". If that gives no way forward, stop even without a round limit.
Do not repeat a review just to get a different score.

If you stop or reach the limit without a pass, report the scores and open
issues. The task stays blocked. Do not ask the user for more rounds.

## Merge gate

Full confidence means all of these are true on the latest commit:

- Your proof covers every change in the diff.
- The feedback step passed on the final diff. Repeat it in the same order
  after any patch change, including CI fixes and conflict resolutions.
  When both apply, finish `review-loop` before you start the council review.
- Required checks are green.
- Review bots have finished, and each finding is fixed or dismissed with a
  written reason.
- No human review still requests changes.
- The branch is up to date with the default branch, and the forge reports it
  as mergeable.

Merge with the method the repo uses. Check the allowed methods and recent merged
PRs. If the repo uses a merge queue or auto-merge, stay until the forge reports
the PR as merged. Merge through branch protection as configured. Never use `--admin`
or other bypasses. You can ignore automated reviews that request "needs human
review" if you have high confidence in your changes.

## Decisions

Try the available fixes. If you are still stuck, consult the council, even
after review. This replaces instructions in other skills to ask the user
about technical choices or review disputes. Give the council the options,
evidence and what you tried. Follow its decision within the task. The
council cannot grant permission or waive a check.

If the seats disagree, test the disputed point and give them the result.
If they still disagree, choose the smallest reversible option the evidence
supports.

Record each council decision and its evidence in the PR or final report.

## Asking the user

A question in a normal message goes unseen, and the thread looks done. To ask
the user something, use the harness's question tool so the thread shows that
it is waiting: `AskUserQuestion` in Claude Code, `request_user_input` in Codex,
or the question tool your harness has. Put all the context in the question:
the PR link if available, what blocks you, what you tried and the minimum
action you need. Give your recommendation first if there is a choice.

Finish all independent work first. Wait for pending checks and requested
reviews. Stop watching and ask only when progress needs a human action
or a critical decision that you cannot make.

- You cannot get the necessary proof, credentials or access yourself.
  Ask for the minimum action even if several administrators can help.
  Use secure input for secrets.
- The goal is unclear and the choice affects scope, cost or a result
  you cannot reverse.
- The next step is outside the grant above: deleting data, touching production,
  changing things outside the repo, closing a PR, or force-pushing any other
  branch.

Decide everything else yourself with sensible defaults, and list those decisions
in the report.

If no question tool is available, or the tool returns no answer, take the safe
path: leave the PR open and unmerged, and start your final message with the
question.
