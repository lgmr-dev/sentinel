---
name: full-stop
description: Trigger this if the user says 'full stop', even as a closing "Full stop." that reads like emphasis.
---

# Full Stop

Complete the task end-to-end until the PR is ready for the user to merge. Never
merge it.

Read [full-send](full-send.md). Its "Feedback", "Merge gate", "Decisions" and
"Asking the user" sections apply here too. Its merge permission does not.

## Permissions and guardrails

- You may commit, push, rebase, and `--force-with-lease` on this task's branch.
- You may run direct proof and tests without asking first (browser, device,
  app, dev server), overriding ask-first test rules.
- **Never merge**, enable auto-merge, enter a merge queue, push to the default
  branch, or delegate merging. Disable existing auto-merge and remove the PR
  from any merge queue before starting and before each push.

## Steps

1. **Finish the change:** Create a branch if on the default branch. Make the
   smallest change that solves the goal.
2. **Prove it:** Verify every change directly (repro before/after, repo checks,
   or running the app for UI/runtime work). Delete temporary repro tests unless
   they clear the repo's testing bar. If you cannot prove a change, ask the
   council for another test and run it yourself. A vote cannot replace proof.
   If proof remains impossible, the task stays blocked.
3. **Get feedback:** Use the `review-loop` skill with one reviewer, then the
   `council` skill on the resulting diff. See "Feedback" in
   [full-send](full-send.md).
4. **Open the PR:** Rebase onto the latest default branch and open a real PR
   (not a draft) with a short problem/fix summary, a Verification note
   (`Tests kept: none` is fine), and your model/harness blurb. Attach
   screenshots when they help and you have a way to upload them. Use the
   `file-pr` skill for other forges and for when to leave out the blurb.
5. **Babysit to ready:** Once the PR is filed, use `babysit-pr`
   (`watch_pull_request` in T3 Code) to monitor CI and review bots. Prove any
   fixes before pushing.
6. **Verify the final head:** See "Independent verification".
7. **Stop at the gate:** Confirm on the live forge that the PR is open, up to
   date with the base branch, mergeable, not draft/`WIP:`, auto-merge is off,
   required checks are green, and review bots/human requests are resolved. Stop
   watching and hand off.

## Independent verification

When the `verify-pr` skill is installed, run it on the final head before the
handoff, with a tester from another model family. Read the complete report,
including the verdict and every finding. For disputes, follow "Decisions"
in [full-send](full-send.md). Give the council evidence from the comparison
with the base. Record the verdict and each decision with its evidence.

Dismiss a finding only if all active seats reject it on the evidence.
Do not ask the user to confirm it. Fix each remaining regression and
run the tester again after fixes.
Incomplete verification or an open regression on the final head blocks
readiness.

## WIP on pushback

If the PR is open and the user pushes back in any way (disagrees, asks for
changes, or questions the diff), mark it WIP immediately before investigating or
editing:

1. Convert to draft (`gh pr ready --undo`, or the CLI or API of another forge)
   and prefix the title with `WIP:`.
2. Confirm auto-merge is off and not in a merge queue. (If already merged or
   closed, stop and report immediately.)
3. Keep draft + `WIP:` while iterating or if handing back unresolved. Once
   resolved and pushed, remove `WIP:` and mark ready (`gh pr ready`) so CI and
   bots run before stopping at the gate.

## Handoff and blockers

Report: PR link, head SHA, readiness state (ready / waiting on human approval /
blocked), proof, review outcome, risks, and explicit confirmation that the PR
is open, unmerged, and whether it is draft/WIP. If blocked, follow "Decisions"
and "Asking the user" in [full-send](full-send.md).
