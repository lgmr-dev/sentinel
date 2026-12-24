---
name: full-send
description: Trigger this if the user says 'full send'.
---

# Full Send

Complete the task end-to-end unattended, from current state to a merged PR.
Only assume this autonomy when the user explicitly says "full send".

## Permissions granted

- Merge the PR once the merge gate passes.
- Force-push this task's branch with `--force-with-lease` after a rebase.
- Run whatever direct proof or tests the change needs without asking first
  (including browser, simulator/device, app, or dev-server checks). This
  overrides ask-first test rules, not repo rules on *how* to test or what
  permanent CI tests to keep.

## Steps

1. **Finish the change:** Create a branch if on the default branch. Make the
   smallest change that solves the goal.
2. **Prove it:** Verify every change directly (repro before/after, repo checks,
   or running the app for UI/runtime work). Delete temporary repro tests unless
   they clear the repo's testing bar. If you cannot prove a change, ask the
   council for another test and run it yourself. A vote cannot replace proof.
   If proof remains impossible, the task stays blocked.
3. **Get feedback:** Use the `review-loop` skill with one reviewer, then the
   `council` skill on the resulting diff. See "Feedback".
4. **Open the PR:** Rebase onto the latest default branch and open a real PR
   (not a draft) with a short problem/fix summary, a Verification note
   (`Tests kept: none` is fine), and your model/harness blurb. Attach
   screenshots when they help and you have a way to upload them. Use the
   `file-pr` skill for other forges and for when to leave out the blurb.
5. **Babysit to green:** Once the PR is filed, use `babysit-pr`
   (`watch_pull_request` in T3 Code) to stay active through CI and review bots.
   Prove any fixes before pushing.
6. **Merge:** When the merge gate passes, merge via the repo's normal method
   (never `--admin` or another bypass). If a merge queue or auto-merge is used,
   wait until the forge shows the PR as merged.
7. **Report:** Share the PR link, merge commit, proof, and decisions made.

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

All true on the latest commit:

- Proof covers every change in the diff.
- The feedback step passed on the final diff. Repeat it in the same order
  after any patch change, including CI fixes and conflict resolutions.
  When both apply, finish `review-loop` before you start the council review.
- Required checks are green and review bots finished (each finding fixed or
  dismissed with a reason; ignore bot "needs human review" stamps if confident).
- No human review still requests changes.
- Branch is up to date with the default branch and mergeable (`BEHIND` or
  `DIRTY` means rebase and re-verify).

## Decisions

Try the available fixes. If you are still stuck, consult the council, even
after review. This replaces instructions in other skills to ask the user
about technical choices, review disputes or a PR that grows from review
changes. Cut that growth first. Give the council the options, evidence and
what you tried. Follow its decision within the task. The
council cannot grant permission or waive a check.

If the seats disagree, test the disputed point and give them the result.
If they still disagree, choose the smallest reversible option the evidence
supports.

Record each council decision and its evidence in the PR or final report.

## Asking the user

Finish all independent work first. Wait for pending checks and requested
reviews. Ask only when progress needs a human action or a critical decision
that you cannot make:

- You cannot get the necessary proof, credentials or access yourself.
  Ask for the minimum action even if several administrators can help.
  Use secure input for secrets.
- The goal is unclear and the choice affects scope, cost or a result
  you cannot reverse.
- The next step is an out-of-scope action like prod/data deletion.

Then stop watching the PR and use the harness question tool with the PR link if
available, blocker, what you tried, and options (recommendation first). Decide
everything else yourself and list those calls in the final report.
