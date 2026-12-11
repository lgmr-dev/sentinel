---
name: last-call
description: "Use when the user says 'last call'. Use it also when the user asks if the thread is done, if it can be settled, closed or archived, or if work is left before that. Checks the live state of the work of the thread and replies with a verdict and each open item. Changes nothing."
---

# Last Call

Tell the user if they can settle this thread now, or if work is left. This is
a question, not a request for a change. Do not do the open work. Do not
settle, archive or close the thread.

## List the work of the thread

Read the thread from its first message. List each request of the user. Also
list each step that you promised: a fix, a test, a review, a PR, a follow-up
or a cleanup. A request that the user cancelled is not open.

## Check each item

Check files, git, PRs and agents live now. Do not trust an earlier report of
them. Take the other items from the thread. Examine each part that the thread
used:

- **Requests and promises.** You finished each one, or your reply gives its
  result.
- **Code.** `git status` and `git stash list` show no change or stash of this
  work that is not committed. Each commit of this work is on a remote, or the
  user said to keep it local.
- **Pull requests.** Each PR of this work has the state merged or closed. An
  open PR with green checks, no unanswered review finding and no conflict
  waits only for the merge by the user.
- **Agents.** No delegate, subagent, background command, watcher or schedule
  that this thread started still runs, unless the user asked to keep it. When
  the host cannot list them, use the completion notices in the thread.
- **Cleanup.** No temporary file, branch or worktree of this work remains,
  except one that the rules tell you to keep.
- **Postponed work.** Each item that the user postponed is in the tracker, or
  your reply gave its text.
- **Proof and questions.** Each change has proof that you saw. No question
  from you or from the user waits for an answer.

When you cannot check an item, it is open. Say what stopped the check.

## Reply

Start with the verdict on its own line:

- `Settle.` No item is open.
- `Settle after you act.` Only actions of the user remain, such as a merge, an
  approval or a decision.
- `Not yet.` Work for you remains.

Then give one line for each open item. Name the item, the evidence that you
saw, the next action and who does it. Do not list the finished items.
After `Not yet.`, ask if you should do your open items.
