# Sentinel

Sentinel gives your coding agents one set of rules and a small set of skills.
It supports Codex, Claude Code, GitHub Copilot CLI, Kiro and OpenCode.

## Install

Clone the repository and run the installer for your hosts.

```sh
git clone https://github.com/lgmr-dev/sentinel.git
cd sentinel
tools/install --global --hosts codex,claude --skills core,ui
```

On Windows, use PowerShell 7:

```powershell
pwsh -File tools/install.ps1 -Global -Hosts codex,claude -Skills core,ui
```

Windows PowerShell 5.1 also works. Run
`powershell -ExecutionPolicy Bypass -File tools\install.ps1` with the same
options.

Start a new agent session after the install.

| Option | Use |
|---|---|
| `--hosts` / `-Hosts` | `codex`, `claude`, `copilot`, `kiro`, `opencode`, or `all` |
| `--skills` / `-Skills` | `core`, `formal`, `ui`, `ops`, or a list. The default is `core`. Use `none` to install only the rules. |
| `--global` / `-Global` | Install into your user folder. |
| `--project DIR` / `-Project DIR` | Install into one repository. |
| `--no-rules` / `-NoRules` | Install only the skills. |
| `--check` / `-Check` | Report the files that differ from this checkout. |
| `--remove` / `-Remove` | Remove the rules and the skills that the installer wrote. |

The rules go into a managed block. The installer keeps the text outside the
block. It writes `.sentinel-owned` into each skill folder that it installs. It
does not replace a folder that it did not write or that somebody changed. When
Sentinel stops shipping a skill, the next run removes that folder, and
`--check` reports it as `RETIRED`.

The installer also takes over the skill folders of Sentinel v0.2.0 if nobody
changed them. `--check` reports these folders as `LEGACY`.

## Where the files go

| Host | Rules | Skills |
|---|---|---|
| Codex | `~/.codex/AGENTS.md` | `~/.agents/skills` |
| Claude Code | `~/.claude/CLAUDE.md` | `~/.claude/skills` |
| Copilot CLI | `~/.copilot/copilot-instructions.md` | `~/.agents/skills` |
| Kiro | `~/.kiro/steering/AGENTS.md` | `~/.kiro/skills` |
| OpenCode | `~/.config/opencode/AGENTS.md` | `~/.agents/skills` |

For Claude Code, the installer also writes the output style
`~/.claude/output-styles/sentinel.md`. See "Rules". The installer writes its
SHA-256 into `output-styles/.sentinel-owned`. It does not replace or remove a
`sentinel.md` that it did not write or that somebody changed.

`CODEX_HOME`, `CLAUDE_CONFIG_DIR`, `COPILOT_HOME`, `KIRO_HOME` and
`XDG_CONFIG_HOME` change these folders. When the installer replaces a rules
file, the file keeps its mode. A project install writes the rules to `AGENTS.md`, and
`CLAUDE.md` imports that file. Project skills go to `.agents/skills`,
`.claude/skills` and `.kiro/skills`.

## Rules

`rules/AGENTS.md` holds the rules. They tell an agent to do these things:

- Change files only when the user asks for a change.
- On a feature branch, add each new request to that branch and its PR. Record
  postponed work in the tracker that the user or the project names.
- Make the smallest complete change. Do not add layers, options or guards that
  the task does not need.
- Write no audit, findings, plan or handoff files.
- Leave the agent instruction files to the user.
- Add no comments to code, except the few that code cannot replace. Remove the
  other comments in each file that the agent changes.
- Remove the temporary files, worktrees, branches and stashes of a task before
  the task ends.
- For a bug, first add one test that fails, then fix the bug and run it again.
- When a mechanical mistake occurred before, add a lint rule or a type check
  that CI runs.
- Write all prose in ASD-STE100 Simplified Technical English. This does not
  limit the reasoning of the agent. Ask for plain prose to stop it in a
  session. To stop it in a repository, say so in its `AGENTS.md`.
- Write no attribution in a repository where `sentinel.attribution` is `off`.

`rules/output-style.md` is a Claude Code output style for short replies. It
tells the agent to give each fact once and to add no claim that it did not
check. In the evals, it cut the replies of Opus and Haiku by half or more. The
installer writes it, but Claude Code uses it only after you pick it: run
`/output-style Sentinel`, or set `"outputStyle": "Sentinel"` in
`~/.claude/settings.json`.

### Attribution

By default, the agent names the model and the harness in each pull request and
PR comment. To stop this for a group of repositories, set
`sentinel.attribution` to `off` in a git config file that only those
repositories include. For example, add this to `~/.gitconfig` for each
repository of the `acme` GitHub organization:

```ini
[includeIf "hasconfig:remote.*.url:git@github.com:acme/**"]
	path = ~/.gitconfig-work
[includeIf "hasconfig:remote.*.url:https://github.com/acme/**"]
	path = ~/.gitconfig-work
```

Then add this to `~/.gitconfig-work`:

```ini
[sentinel]
	attribution = off
```

`hasconfig` needs git 2.36 or later. To match a folder, use `gitdir:~/work/`
in place of `hasconfig:...`. A repository with no remote matches only
`gitdir:`. On a machine for work only, set the value in `~/.gitconfig`. Write
each URL pattern in the form that `git config --get remote.origin.url` prints.

Linked worktrees use the setting of their repository. Run
`git config --get sentinel.attribution` in a repository to see the value. Each
other repository keeps the full attribution.

## Skills

The `core` profile is for delivery, review, understanding and writing. An
agent can also load each skill when its description fits the task.

| Skill | Say | Result |
|---|---|---|
| `full-send` | "full send" | The agent does the work, proves it, files the pull request and merges it when the checks of the branch protection pass. |
| `full-stop` | "full stop" | The agent stops when the pull request is ready for you to merge. |
| `review-loop` | "review loop" or "sol loop" | A reviewer from the `reviewer` role of the seats file reviews the change in a loop until both agents agree, for 10 rounds by default. A model of another family goes first. When the reviewer reaches a usage limit, the next member of the role continues. |
| `council` | "council" | The seats of the `council` role review until they agree, for 10 rounds by default. A seat that reaches a usage limit stops, and the other seats continue. The default seats are `fable`, `sol` and `muse`, each at high effort. Name fewer seats, other models, efforts or limits in the request. |
| `council` | "arena", or a design request to the council | Each model writes its own plan. A judge scores the plans without model names. The agent merges the best parts into one plan. |
| `file-pr` | "file a PR" | The agent files a short pull request. |
| `babysit-pr` | "babysit" | The agent watches CI and review bots and fixes real findings. |
| `modernize` | "modernize" | The agent rebases an old pull request and asks if it still has a use. |
| `leaving-pr-comments` | (automatic) | The agent marks the comments that it writes for you. |
| `untangle` | "untangle" | The agent finds what a codebase does not need and proves each cut. |
| `cleanup` | "clean up the branches" | The agent removes merged worktrees and branches and reports the others. |
| `verify-pr` | "verify this PR" | A tester from another model family runs the app, compares each fault with the base, and reports each regression with steps to reproduce. `full-stop` runs it before the handoff. |
| `no-comments` | "remove the comments" | The agent removes comments that code can replace, and keeps the others with a reason. |
| `tldr` | "tldr" | A short version that keeps each fact that you need to decide or act. |
| `technical-writing` | "simplify this", "STE" | Docs, PR text and rewrites in simple technical English, without AI patterns. |

`skills/council/seats.json` holds the default seats and roles.
`council` and `review-loop` read them with `skills/council/scripts/seat.mjs`.
So these two skills, and the `core` profile, need Node 22 or later.

At xhigh, `council`, `cleanup`, `no-comments`, `review-loop` (as `sol-loop`,
31 October 2026), `technical-writing` and the rules for comments and cleanup
changed the result on 4 or 5 models.
`statechart` changed it on 2 or 3 models.
See [evals/README.md](evals/README.md).

The CI job version of `patrol` changed the result on 5 models, and
`verify-pr` on 2. For a CI check
of the boundaries, `featuremap` changed it on 2 or 3 models. As a one-off map,
it changed it on 1 model. Its script ran on real projects.

Sources: `untangle`, `cleanup`, `no-comments`, `tldr`, `verify-pr`, `patrol`
and `featuremap` are from Sentinel. `technical-writing` and `statechart` are
from [pstack](https://github.com/cursor/plugins/tree/main/pstack). The other
skills are from [tstack](https://github.com/t3dotgg/tstack). Sentinel keeps
the T3 Code routes of tstack and adds a route for each other CLI.

`full-send` merges without a person, and only the words "full send" start
it. It merges through the branch protection of the repository and never uses
`--admin` or another bypass. So the checks of the branch protection are the gate.
In the evals, it changed the result on 5 models. `full-stop` reads a copy of
it and stops before the merge.

The `formal` profile holds `statechart`, for code where events can occur in
many orders, such as locks, retries, queues and protocols. It checks a TLA+
model with TLC and draws it as a Mermaid chart, with the shortest path to each
state that breaks a rule. It also draws the lemmas and the proof tree of a
Lean 4 proof, and marks each gap.

`statechart` needs Node 22.18 or later, Bun or Deno. On native Windows, start
`statechart.ts` with Node, as the skill tells. On the first TLA+ run, it
installs Java and TLC with mise and needs the network. Set `TLA2TOOLS` and
`JAVA` to use your own copies. For Lean 4, it accepts only Lean v4.34.1. It
uses `LEAN_SYSROOT` or else the `lean` on the `PATH`, and when it finds
neither, it installs Lean with mise on Linux and macOS.

The `ops` profile holds two skills that ship scripts. Both need Node 22 or
later. Copy the script into the repository, so that CI runs the same file.

- `patrol` runs a coding agent on a schedule on GitHub, GitLab or Azure
  DevOps. A playbook scans for defects. A council of models votes on each
  defect and plan. In the higher modes, one issue becomes a PR. Patrol starts in
  demo mode, which opens no PR. A CI job tests each PR.
- `featuremap` writes one feature map for a monorepo in many languages. It
  reads edges from JS, TS, Python, C and C++ code, `go list`, `cargo metadata`
  and the CMake File API. It checks which features may use which in CI, with a
  baseline that can only shrink, and draws the graph.

Install it with `--skills core,ops`.

The `ui` profile is for interface work.

| Skill | Use |
|---|---|
| `impeccable` | Design commands: craft, shape, critique, audit, layout, typeset, polish and more |
| `beast-ui` | One quality pass before handoff: audit, layout, typeset, polish and optimize |
| `frontend-design` | Creative direction for a new interface |
| `doc-view` | A readable HTML view of a Markdown document |
| `react-best-practices` | Vercel performance rules for React and Next.js code |
| `react-composition-patterns` | Vercel composition patterns for React components and APIs |

Start new interface work with `impeccable craft` or `frontend-design`. Use an
Impeccable command for one fix. Run `beast-ui` before you hand off.
`file-pr` runs beast-ui on an interface change if you installed the `ui`
profile.

To add the UI skills to one repository only:

```sh
tools/install --project ../web-app --hosts all --skills ui --no-rules
```

## Seats

A seat is a model that `council`, `review-loop` or Patrol starts. You do not
have to change the seats. The defaults ship with the install. A seat with
`track` follows the newest model of its line when the route lists its models.
The T3 list is short. When it leaves out the newest model, the seat takes the
newest listed model.

To change the seats, write one file: `$XDG_CONFIG_HOME/sentinel/seats.json`.
With no `XDG_CONFIG_HOME`, the file is `~/.config/sentinel/seats.json`.
`council`, `review-loop` and Patrol read it. A repository cannot change it.

For `council` and `review-loop`, write only the entries and roles that you
change. Each other entry and role comes from the defaults. Write a `family`
when you change a `model` or a `provider`. When the new model has another
family, also write its `provider`. An entry with a `model` and no `track` is a
pin. To follow a line, also write the `track`.

Patrol reads no defaults. The host file needs an entry with a `model` for the
lead and for each council seat of `patrol.json`. Write a `family` only for a
model that you checked. A same-family tester also needs `provider` and
`effort`. Patrol ignores `track`, but `council` and `review-loop` read the same
entries. So add `track` to each full entry that must follow its line.

When you change the model of the lead, also change the model of the scheduled
task. The stock `patrol-verify` job runs Codex, so it needs an OpenAI key.

To see the seats after the merge, or the error, run this command. Take the
skills folder of your host from "Where the files go".

```sh
node <skills folder>/council/scripts/seat.mjs resolve council
```

The report of each skill gives the ID that the run used, and its `source`.

Run the installer to get new default `model` IDs, as "Updates" says. The
routes that list no models use them: the Claude CLI and Muse. A user entry
with a `model` keeps that `model`, and Patrol uses it. Change it by hand for a
new model.

To change the seats for one run, name the members or the effort in the
request, as the `council` skill says. For `review-loop`, name the reviewer. For
a pinned seat, name the provider, the model and the effort.

Pin `sol` to GPT-6.1 Sol:

```json
{ "models": { "sol": { "model": "gpt-6.1-sol", "family": "gpt" } } }
```

Remove Muse from the council:

```json
{ "roles": { "council": ["fable", "sol"] } }
```

Use only Claude models:

```json
{
  "models": {
    "fable": { "provider": "claude", "model": "claude-fable-5-2", "track": "claude-fable-*", "family": "claude", "effort": "high" },
    "opus": { "provider": "claude", "model": "claude-opus-5-5", "track": "claude-opus-*", "family": "claude", "effort": "high" }
  },
  "roles": {
    "reviewer": ["fable", "opus"],
    "council": ["fable", "opus"]
  }
}
```

For Patrol with one family, set these keys in `patrol.json`: `mode` to
`full-stop`, `lead` to `opus`, `council.seats` to `["fable", "opus"]`,
`council.triage_quorum` to 2 or less, and `council.one_family` to `true`. The
template starts in `demo`. The tester is then `fable`, with the family of the
lead.

To merge with no person, set `mode` to `full-send`. Then the scheduled run has
no tester of another family. The CI job `patrol-verify` runs Codex on the PR.
On GitHub, it skips drafts and PRs from forks. On a setup with only GPT models,
it has the family of the lead too.

Keep `review` `both` and at least one check in `merge.required_checks`. With
`review-loop` and no checks, the only test proof of the gate is the
`verify: pass` of the current head. The gate also checks the mode,
`patrol:hold`, the diff limits, the PR state and head, and the owner gates.
Before you change to `full-send`, read some `full-stop` runs that end as
`Ready for owner`. Each handoff must give a tester pass at the final PR head
and name the launch of the same-family tester.

Use a lower effort for `fable`:

```json
{ "models": { "fable": { "effort": "medium" } } }
```

## Updates

A bot compares tstack, pstack, Impeccable, Frontend-design and the Vercel skills with their pins each
Monday. When an imported file changes, the bot opens a draft pull request with
the new pins and the full diff. It merges each upstream change into the
Sentinel edits of that file. After you merge the pull request, pull this
repository and run the installer again.

A repository with `patrol` needs more steps. An old playbook asks for
`sol-loop`, and its step 1.4 then ends the run as `Incomplete`. A scheduled
run reads only the playbook. Do these steps in this order:

1. Pause the scheduled task.
2. Run the installer.
3. Copy the new `playbook.md` and `patrol.mjs` to `tools/patrol/` in each
   repository, and merge them into the default branch. Copy both, because an
   old `patrol.mjs` refuses the review value `review-loop`. A scheduled run
   checks out `origin/HEAD`, so a local copy has no effect.
4. If the `patrol.json` of the repository names a seat that the host seats
   file does not define, add the entry. Patrol reads only the host file. The
   Patrol of Sentinel now names the seat `sol`. Without a `sol` entry, `start`
   gives "the seat sol is not in seats.json". Add `track` to each entry that
   must follow its line. An entry with `model` and no `track` is a pin.
5. Start the scheduled task again.

## Known limits

- The installer does not prove that a session loaded the rules. A custom agent
  can ignore the user files.
- Codex reads `AGENTS.override.md` instead of `AGENTS.md` when both exist. The
  installer gives a warning in that case.
- `babysit-pr` waits with `pr-wait`, which needs Python 3 and the GitHub CLI.
- `patrol` does not follow `sentinel.attribution`. Its issues, labels and
  branches name the tool, and its log issue names the models.
- T3 Code does not show Kiro skills in its `/` and `$` menus
  ([pingdotgg/t3code#31645](https://github.com/pingdotgg/t3code/issues/31645)).
  The Kiro session still lists them. A Kiro custom agent also gets the skills
  in `~/.kiro/skills` when its `resources` list has no `skill://` entry.
- OpenCode reads `~/.claude/skills` and `~/.agents/skills`. With Claude Code
  and Codex on the same machine, OpenCode sees each skill two times. Set
  `OPENCODE_DISABLE_CLAUDE_CODE=1` to make OpenCode ignore the Claude folders.

## Maintain

- `make test` runs the installer and import tests. It needs Node 24 or later.
  CI also runs them on macOS and Windows. The run fails when a test leaves a
  file or folder in the temporary directory.
- `make lint` checks the shell scripts, the privacy of the files and the STE
  prose.
- Run `make hooks` once in each new clone to turn on the Git hooks of
  `tools/hooks`. Git then ignores the hooks in `.git/hooks` of that clone.
  Before a commit, `tools/privacy.sh` stops on a home folder path, a symbolic
  link or the address of a personal mailbox in a file. Before a push, it checks
  only the commits that the remote does not have. It stops on a personal
  address in an author, committer, trailer, tag or branch name. It also stops on
  a home folder path in a message and on history with another root commit.
- CI runs the same privacy check on the commits of each pull request.
- Rebase each open branch on `main` after the hooks arrive. Git runs no hook
  in a branch without `tools/hooks`.
- `make check` compares the imported files with `upstream/lock.json`.
- `make eval` runs the eval cases that your changes touch, on Opus and Sol,
  with Claude Code and Codex, in a new temporary home folder with a fresh
  install. The runs use your logins and count against your plan. Pass options
  with `ARGS`, for example `make eval ARGS="--case tldr"`, or
  `ARGS="--ab"` for the full A/B with and without each skill. Results go to
  `evals/results/`, which git ignores. `evals/README.md` explains the modes
  and gives the last results for each skill.
- `node tools/upstream.mjs --update` imports the newest upstream revisions.
  After a manual edit of `upstream/imports.json`, `--sync` imports again at the
  pins.
- `--verify`, `--sync` and `--update` read the upstream files through the
  GitHub API. They use `GH_TOKEN`. If it is not set, they use the token of
  `gh auth login`. Without a token, GitHub allows 60 requests per hour.
- To change an imported file, edit it and run `--sync`. The lock records the
  edit, and `--update` merges later upstream changes into it. A conflict stops
  the update with conflict markers in the file. Resolve them, then run
  `--sync`.

Sentinel uses the [MIT license](LICENSE). The imported skills keep their
licenses. See [THIRD_PARTY.md](THIRD_PARTY.md).
