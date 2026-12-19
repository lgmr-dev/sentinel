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
3. **Get feedback.** Run `review-loop` with one reviewer, then run `council`
   on the corrected diff. Follow "Feedback" below.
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

If you cannot prove a change, ask the council for another way to test it.
Run the test yourself. A vote cannot replace proof.

## Feedback

Use the seats of each skill unless the user names others. Use the same
council for reviews and decisions. In Patrol, the review rule in the playbook
replaces step 3. Use the limits and owner gates in the playbook.

Each council seat must give the same diff at least **9.0/10** in one
round. Never average scores. Exclude seats at a usage limit as `council`
directs. Block approval if no seats remain or any remaining score is missing.

Fix real findings and prove the fixes. If a score falls short, ask the seat
which defect justifies it. Send fixes or new evidence for another review.
Do not expand the task to raise a score.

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
- Step 3 passed on the final diff. In both `full-send` and `full-stop`,
  repeat step 3 after any patch change, including CI fixes and conflict resolutions.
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

Make routine decisions yourself. Check the request, the repository and the
evidence. Try the available fixes. If you are still stuck, consult the
council, even if it already reviewed the change. This rule replaces requests
in the other skills for the user to settle technical choices or review disputes.

Give the council the options, evidence and what you tried. Follow its decision
within the task. If the seats disagree, test the disputed point and give them
the result. If they still disagree, choose the smallest reversible option that
the evidence supports. Record the decision, reasons and proof in the PR or
final report. Resume the work and complete each review in step 3.

## Asking the user

Finish all independent work first. Ask only when the user alone can act or
make a critical decision. The user may need to supply a credential or grant
access. Use a secure input for secrets. Get permission before a change of
scope, a new cost or an irreversible action outside the grant.

The council cannot grant permission or waive a check. Without permission,
do not delete data, change production, act outside the repo, close a PR or
force-push another branch.

Use the harness's question tool. Give the PR link if available, the blocker,
what you tried and the minimum action you need. Give your recommendation
first if there is a choice. If you cannot ask or get no answer, start the
final report with the question. Leave any blocked PR open and unmerged.
