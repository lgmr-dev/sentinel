---
name: review-loop
description: Use when the user says "review loop" or "sol loop".
---

# review-loop

<<<<<<< local
This is a workflow for making your code changes more correct before (or
sometimes after) filing a pull request. tl;dr - use the reviewer of the seats file to review
your code in a loop.

Make the most minimal possible changes to appease the reviewers. Be careful
of scope creep and don't be scared to push back.

## Budget

- Default: 10 rounds total. Round 1 is full. Later rounds check only
  changed code and open findings. The user can set another limit.
- Stop early if a round returns only nits. Declined nits, comment/doc/format-only
  fixes, and deleting or trimming low-value tests need no new round.
- One reviewer only. The reviewer must not start subagents or reviewers.
- Keep a ledger: id, severity, outcome, usage if returned. Never guess it.

## 1. Scope
=======
Have a second model review your code in a loop before (or after) opening a PR.

Make the smallest possible changes to satisfy the reviewer. Push back on scope
creep. If the PR size starts to grow meaningfully from review changes, stop
immediately.

## Reviewer
>>>>>>> upstream

Use OpenAI's latest GPT Sol model (via `delegate_task` with `role: "review"` in
T3 Code, or a native Sol subagent outside T3), unless the user names another
model. One reviewer at a time; it must not start subagents.

<<<<<<< local
Find the base after `git fetch origin`:

- PR: `gh pr view <n> --json baseRefName,headRefOid`. On another forge, use
  its CLI or API for the same step. Find the forge from the PR URL, the remote
  URL, the CI files and the signed-in CLIs. Check out the branch
  only if clean. Confirm `HEAD` is the PR head, or ahead only by this
  change. Base: `git merge-base HEAD origin/<baseRefName>`.
- Local: `git merge-base HEAD origin/<default-branch>`. No remote: a base
  the user names, or `HEAD` for uncommitted changes only.

The change is base to working tree in those paths, with untracked files.
Use one diff command all rounds. State intent and out-of-scope in 1-2
sentences. Run covering checks. Do not send code this change breaks. Note
missing or pre-failing checks in the brief.

## 2. Start the reviewer

Pick the reviewer from the seats file. `seat.mjs` is in the `council` skill
folder next to this skill folder. Run it as
`node <council skill folder>/scripts/seat.mjs resolve reviewer ...`.
The trigger "sol loop" names this skill, not a seat. The reviewer comes from
the `reviewer` role.

- If the user names the reviewer by provider, model, and effort, use it. Do
  not run `seat.mjs`.
- If the user gives an exact model ID, use that ID. If the user also gives a
  seat name of the seats file, take the other fields from that entry.
- If the user gives only a seat name of the seats file, run
  `seat.mjs resolve reviewer --names <name>`.
- If the user names only an Astra version, such as "Astra 6.3", run
  `seat.mjs resolve reviewer --names astra`. Put the version in place of `*` in
  its `track`, and start only that ID. For another one-run change, name the
  reviewer by provider, model, and effort.
- If the user names a reviewer that is neither a seat name of the seats file nor a model ID, report it and start no
  model. Do not guess an ID. An ID that the model list of the route gives for
  that name is not a guess.
- Else run `seat.mjs resolve reviewer --author-family <family>`. Your family is
  `claude` for a Claude model, `gpt` for a GPT model and `muse` for a Muse
  model. On a model of another family, leave out `--author-family`. Take the
  first member that a route can start. If no route runs the provider of a
  member, take the next member and report the skip.

When the route lists its models, add one `--available <provider>=<id>,<id>...`
for each provider. Use the `provider` value of the seats file, such as `claude`
for the T3 provider `claudeAgent`. A seat with `track` then takes the newest
listed ID of its line, with `source: track`. Without a list or a match, it keeps
its `model`, with `source: model`. In T3, use the IDs of the one
`orchestrator_capabilities` call that the host lets you make before the first
`delegate_task`. The T3 list is short. When it leaves out the newest model, the
seat takes the newest listed model. For one exact reviewer, give its ID as
`search` in that call. In Codex, the native subagent route and `codex exec`
take the `slug` of each model with `visibility` `list`:

```sh
codex debug models | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.parse(s).models.filter(m=>m.visibility==="list").map(m=>m.slug).join(",")))'
```

Start a pinned ID, a named ID or an ID with `source: model` with no list check.
If a named member, a named version or its start fails, report it and stop. Do
not take the next member. If `seat.mjs` exits with an error, or if `node` does
not run, report the message. Do not guess the reviewer. If the reviewer has
your family, start it in a fresh context.

In T3, call `orchestrator_capabilities`. Pick the reviewer as above unless the user
named one. Do not hardcode an ID. Use the `effort` of the seat unless the user names
another effort. Record provider, model, and effort
only if exposed. Use `delegate_task` every round (`role: "review"`,
`mode: "async"`). Save `taskId`. New `clientRequestId` per round.
`childThreadId` is storage, not the next target. Do not use
`t3_thread_send`, `create_threads`, or `t3_thread_launch` for review.

In T3 Code, if its tools are not listed, try one direct capability call. Outside T3, use
a native subagent that can select the exact ID and keep its ID. In Claude Code, use a custom subagent
only if it is set up to run that ID. Otherwise, start each round as a background
command with the brief on stdin, such as `claude -p --model <ID> ...` from the `council` skill or
`codex exec --sandbox read-only --model <ID> -c model_reasoning_effort=<effort> -`.
Without that CLI, use another CLI from the `council` skill that runs the ID.
If no route runs any member, report the blocker. Do not substitute a model.
=======
## Budget

- Up to 3 rounds (up to 5 for security, auth, permissions, data loss, or
  concurrency, or if the user asks).
- Stop early if a round only has nits, or if your edits are only docs,
  comments, formatting, or deleting redundant tests.

## 1. Scope

Check `git status --short` and keep unrelated changes out of scope (stop and
ask if they overlap). Find the base commit (`git merge-base HEAD
origin/<base-branch>` after `git fetch origin`, or `HEAD` for uncommitted work
only). Run the relevant checks before sending for review.
>>>>>>> upstream

## 2. Review brief

<<<<<<< local
When the reviewer reaches a usage limit, do not wait for the limit to reset.
Take the next member of the `reviewer` role that a route can start, report the
switch, and continue with the ledger. In the PR line and the report, name
each model and the round where it started. For a reviewer that the user named,
or when no member remains, stop and report the open findings.

Round 1 brief (T3 children and CLI reviewers get no history):
=======
Send this brief in round 1:
>>>>>>> upstream

```
Review only. Do not edit, commit, push, comment on PRs, or start subagents.
Repo: <abs path>
Base: <sha> (diff with `git diff <base> [-- <paths>]`, plus untracked files in `git status --short`)
Intent: <1-2 sentences>
Out of scope: <scope>
Checks: <results; note missing or pre-failing>

Read surrounding code. Find real bugs, broken callers, or mismatches with intent.
Skip style unless it hides a bug. Favor the smallest change.
Flag unneeded code, guards, or low-value tests (say whether to delete, trim, or fold).
Do not ask for tests on rare edge cases, UI polish, or nits. Only ask for a test if you name the realistic regression and why existing checks miss it.

Severity: blocker (intent is broken), should (real bug callers will hit), nit (everything else).
Reply format:
VERDICT: APPROVE or CHANGES
S1 [blocker|should|nit] <file>:<line> <issue>. Fix: <suggestion>
```

## 3. Handle findings

Verify each finding and its severity yourself. Rare edge cases, other paths,
or bare "add a test" asks are nits no matter how they are labeled.

- **Agree:** Make the smallest fix (prefer deleting or narrowing code over
  adding helpers, caches, or options) and prove it works. Keep a permanent test
  only if it clears the repo's testing bar.
- **Disagree:** Reply with concrete evidence (`file:line`, test, or output).
- **Nit or out of scope:** Decline in one line and note it as a follow-up.

Re-run checks and `git diff --shortstat <base>`. If the PR grew meaningfully
from review changes, stop immediately and check with the user before doing more.

## 4. Follow-up rounds

<<<<<<< local
Start one only if budget remains and a blocker or should is open, behavior code
changed, or approval does not cover the current behavior diff. Use a fresh
`delegate_task` in T3 or a fresh CLI round, or follow up the saved native ID. Send the round 1 brief,
the ledger (`fixed:` / `disagree:` / `declined:` + evidence), the same base
diff, and the change since last round. Tell the reviewer: open ids and changed code only.
Mark each old id `resolved` or `still open: <reason>`.
=======
Run another round only if a blocker or `should` is still open, or if behavior
code changed after the last review.
>>>>>>> upstream

Send a fresh review task (or follow up the saved subagent) with the original
brief, what you fixed or disputed (with evidence), and the diff since the last
round. Ask the reviewer to check only open findings and changed code, and mark
each old ID as `resolved` or `still open: <reason>`.

## 5. Finish

- **Approved:** No open blockers or `should` items on the current diff.
- **Stuck or out of rounds:** Summarize both sides in 2-3 lines each and let
  the user decide. Hitting the round limit is not approval.

<<<<<<< local
`Reviewed with review-loop: <N> rounds with <model>. Verdict: approved`.

Add `on <effort>` only if verified. Skip this line when
`git config --get sentinel.attribution` prints `off`.

Report: rounds, model ID and `source`, if the reviewer has your family, what the reviewer changed, diff size before/after, fixed and
declined findings with reasons, usage if exposed (else say not), pushed or not.
Put your own findings in the same ledger. For each finding that you did not
fix, yours or the reviewer's, give the reason in one line.
=======
Do not push during the loop. Push after approval only if asked. When pushing to
a PR, add above the model blurb:

`Reviewed with sol-loop: <N> rounds with <model display name>. Verdict: approved.`

Summarize: rounds, model used, diff size before/after, what changed, declined
findings, and whether you pushed.
>>>>>>> upstream
