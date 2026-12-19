---
name: catch-up
description: "Use when the user says 'catch up' or 'catch me up' about a thread, branch, issue or PR. Check whether the work still matters and recommend DROP or CONTINUE. A request for a recap alone permits no action on the work."
---

# Catch up

Help the user decide whether to resume the work. For a recap alone,
inspect the work, fetch remote refs and give the summary. Do not edit,
rebase, push, close, comment, clean up or settle the thread.

## Check what changed

Read the thread for the goal, the decisions and the work that remains.
Check the current branch, local commits and edits. Identify any PR and
issue from the thread, even if another branch is active.

Fetch the current default branch. For a PR, also fetch its actual base
and head. Check the live PR, CI, reviews and issue. Look for an equivalent
fix in other open and merged PRs. Check whether the problem still exists
on the target branch. Include callers that changed since the branch diverged.

## Choose a recommendation

- **DROP** when the goal is complete, the problem no longer exists or
  another PR clearly covers the work. Cite the evidence. Distinguish an
  open replacement from a fix on the base. A closed PR alone proves
  nothing about the problem.
- **CONTINUE** when the work still matters or the evidence is incomplete.
  Say what you could not check. If an API, a caller or a requirement
  changed, explain the smallest change that still meets the goal. A clean
  rebase alone cannot prove that the code still fits.

## Act only on an explicit request

Do only the actions the user names. Neither verdict grants permission.
Never merge or close another person's PR. Never merge this thread's PR.
If you cannot verify the target or the reason to act, stop and say why.

### DROP

1. For closure, limit the change to this thread's PRs and obsolete issues
   that this thread opened. Give the reason. Keep a shared issue open for
   an open replacement.
2. If the user requests a handoff, link the closed PR on the replacement
   PR. Ask the author to notify the user if the replacement does not merge.
   Use `leaving-pr-comments` for each GitHub comment.
3. For cleanup, identify each resource by its recorded task ID, branch or
   process ID. Verify the command before you stop a process. Keep shared
   resources, local edits and unpushed work. In T3 Code, stop this thread's
   PR watch with `unwatch_pull_request`.
4. If any step fails, report what remains and leave the thread open.
   In T3 Code, settle only on request. Load the skills for the summary
   before you call `t3_thread_organize` with `settle` as the last tool call.

### CONTINUE

For a PR, use `modernize` only when the user requests a rebase or
modernization. A rebase alone stays local. Skip the push unless the user
asks to push or to modernize the PR. Stop before a push if the code needs
a rewrite. Without a PR, rebase only on request, on a clean branch with a
known base. Leave the thread open.

## Give the summary

Load `tldr` and `technical-writing`. Use `tldr` to shorten the thread and
your findings. Apply `technical-writing` to the result. Use this reply
format even after `modernize`. Map `CLOSE` to `DROP`, and `REWORK` or
`MODERNIZE` to `CONTINUE`.

Aim for a summary the user can read in 15 seconds. Give one short line
per item. Keep only facts that change the decision.

- Start with `DROP` or `CONTINUE`, the goal and the decisive evidence.
- Link the PR or issue. Give the current state of CI and reviews.
- Name any blocker, uncertainty or local work the user must keep.
- Say what changed if you acted. If work remains, end with one next
  step and its owner.

Omit the command history, code samples and test details.
