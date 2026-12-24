# Sentinel

Sentinel installs one set of rules and a set of skills for coding agents.
It supports Codex, Claude Code, GitHub Copilot CLI, Kiro and OpenCode.

## Install

```sh
git clone https://github.com/lgmr-dev/sentinel.git
cd sentinel
tools/install --global --hosts codex,claude --skills core,ui
```

On Windows, use PowerShell 7:

```powershell
pwsh -File tools/install.ps1 -Global -Hosts codex,claude -Skills core,ui
```

In Windows PowerShell 5.1, run
`powershell -ExecutionPolicy Bypass -File tools\install.ps1` with the same
options.

Start a new agent session after the install.

`tools/install --help` and `tools/install.ps1 -Help` list the options.

- `--project DIR` installs into one repository in place of your user folder.
- `--skills none` installs only the rules. `--no-rules` installs only the
  skills.
- `--check` reports each install item that is missing or changed.
- `--remove` removes the rules, the skills and the output style that the
  installer wrote.

Run `--check` and `--remove` with the options of your install. Several hosts
read the shared `.agents/skills` folder. A removal for one host also removes
those skills for the others.

## Where the files go

| Host | Rules | Skills |
|---|---|---|
| Codex | `~/.codex/AGENTS.md` | `~/.agents/skills` |
| Claude Code | `~/.claude/CLAUDE.md` | `~/.claude/skills` |
| Copilot CLI | `~/.copilot/copilot-instructions.md` | `~/.agents/skills` |
| Kiro | `~/.kiro/steering/AGENTS.md` | `~/.kiro/skills` |
| OpenCode | `~/.config/opencode/AGENTS.md` | `~/.agents/skills` |

`CLAUDE_CONFIG_DIR` and `KIRO_HOME` change the rules and skills folders of
their host. `CODEX_HOME`, `COPILOT_HOME` and `XDG_CONFIG_HOME` change only the
rules file.

A project install writes the rules to `AGENTS.md`. With Claude Code,
`CLAUDE.md` imports that file. Project skills go to `.agents/skills`, `.claude/skills` and
`.kiro/skills`.

## Rules

[rules/AGENTS.md](rules/AGENTS.md) holds the rules. Read them before you
install. One rule makes the agent write all prose in ASD-STE100 Simplified
Technical English. To stop it for one session, ask for plain prose. To stop it
in one repository, say so in the `AGENTS.md` of that repository.

With the Claude Code rules, the installer also writes the output style
[rules/output-style.md](rules/output-style.md). It asks for short replies. To
use it, select the `Sentinel` output style in Claude Code. The
[Claude Code output style docs](https://code.claude.com/docs/en/output-styles)
give the steps.

### Attribution

By default, the agent names the model and the harness in each pull request
and PR comment. To stop this for a group of repositories, set
`sentinel.attribution` to `off` in a git config file that only those
repositories include. For example, add these lines to `~/.gitconfig` for the
repositories of the `acme` GitHub organization:

```ini
[includeIf "hasconfig:remote.*.url:git@github.com:acme/**"]
	path = ~/.gitconfig-work
[includeIf "hasconfig:remote.*.url:https://github.com/acme/**"]
	path = ~/.gitconfig-work
```

Then add these lines to `~/.gitconfig-work`:

```ini
[sentinel]
	attribution = off
```

- `hasconfig` needs git 2.36 or later.
- Write each URL pattern in the form that
  `git config --get remote.origin.url` prints.
- To match a folder, use `gitdir:~/work/` in place of `hasconfig:...`. A
  repository with no remote matches only `gitdir:`.
- On a machine for work only, set the value in `~/.gitconfig`.

Run `git config --get sentinel.attribution` in a repository to see the value.

## Skills

`--skills` takes one or more profiles. The default is `core`. An agent loads a
skill when you say its words or when its description fits the task.

| Profile | Skill | Say | Result |
|---|---|---|---|
| core | `full-send` | "full send" | The agent does the work, proves it, files the PR and merges it. |
| core | `full-stop` | "full stop" | The same as `full-send`, but the agent does not merge. If you push back on the open PR, the agent marks it as WIP until the point is resolved. |
| core | `review-loop` | "review loop" or "sol loop" | One reviewer checks the change, for 10 rounds by default. It prefers another model family. At a usage limit, the next reviewer of the role continues. |
| core | `council` | "council" | Several models review the change, for 10 rounds by default. A seat at a usage limit stops, and the other seats continue. |
| core | `council` | "arena" | Each model writes a plan, a judge scores the plans, and the agent merges the best parts. |
| core | `file-pr` | "file a PR" | The agent files a short PR. |
| core | `babysit-pr` | "babysit" | The agent watches CI and review bots and fixes real findings. |
| core | `modernize` | "modernize" | The agent rebases an old PR and asks if it still has a use. |
| core | `leaving-pr-comments` | (automatic) | The agent marks the PR comments that it writes for you. |
| core | `untangle` | "untangle" | The agent finds what a codebase does not need and proves each cut. |
| core | `cleanup` | "clean up the branches" | The agent removes the safe worktrees and branches of merged or closed PRs, and reports the others. |
| core | `verify-pr` | "verify this PR" | An independent tester runs the app and reports each regression. |
| core | `no-comments` | "remove the comments" | The agent removes the comments that code can replace. |
| core | `catch-up` | "catch up" or "catch me up" | The agent checks what changed and recommends `DROP` or `CONTINUE`. It acts only on request. |
| core | `last-call` | "last call" | The agent checks the work of the thread and tells you if you can settle it, or what is left. |
| core | `tldr` | "tldr" | A short version that keeps each fact that you need. |
| core | `technical-writing` | "simplify this", "STE" | Docs and rewrites in simple technical English. |
| formal | `statechart` | "draw a state chart" | Checks a TLA+ model or a Lean 4 proof and draws it. |
| ui | `impeccable` | "impeccable critique" | Design commands such as critique, audit, layout and polish. |
| ui | `beast-ui` | (automatic) | One quality pass on an interface before handoff. |
| ui | `frontend-design` | (automatic) | Creative direction for a new interface. |
| ui | `doc-view` | (automatic) | A readable HTML view of a Markdown document. |
| ui | `react-best-practices` | (automatic) | Vercel performance rules for React and Next.js code. |
| ui | `react-composition-patterns` | (automatic) | Vercel composition patterns for React components and APIs. |
| ops | `patrol` | "scheduled agents" | A scheduled agent files issues for defects, also in demo mode. In `full-stop` or `full-send` mode, it turns issues into PRs. |
| ops | `featuremap` | "feature map" | A feature graph of a monorepo and a CI check of its boundaries. |

`full-send` and `full-stop` run `review-loop` and then `council`. By default,
each active council member must give at least 9.0/10 in the same round.
Members at a usage limit leave the review. Approval needs at least one
member and a score from each remaining member.
If you cannot access a model, select other members as [Seats](#seats) shows.

The council has up to 10 rounds per review. A patch change after approval
starts a new review. You can set another grade or limit.
Say "regardless of iteration count" to remove the limit.

The agent takes technical disputes to the council and records the decision
and its evidence. It asks only when a person must act or make a critical
decision, for example to grant access.

`full-send` merges without asking you. Only the words "full send" start it.
It merges only when the branch protection allows it, and never uses `--admin`
or another bypass.

Some skills need more tools:

- `council`, `review-loop`, `patrol` and `featuremap` need Node 22 or later.
- [skills/statechart/SKILL.md](skills/statechart/SKILL.md) gives the
  runtimes of `statechart`. Set `TLA2TOOLS` and `JAVA` to use your own TLC
  and Java.
- Outside T3 Code, `babysit-pr` waits with `pr-wait`, which needs Python 3
  and the GitHub CLI.

[evals/README.md](evals/README.md) gives the eval results.
[THIRD_PARTY.md](THIRD_PARTY.md) gives the source of each skill.

## Seats

A seat is a named model that `council`, `review-loop` and Patrol start. The
defaults are in [skills/council/seats.json](skills/council/seats.json).

To change the seats, write `$XDG_CONFIG_HOME/sentinel/seats.json`. With no
`XDG_CONFIG_HOME`, the file is `~/.config/sentinel/seats.json`. A repository
cannot change it. For `council` and `review-loop`, write only the entries and
roles that you change. The other entries and roles come from the defaults.

- An entry with a `track` follows the newest model of its line when the host
  lists its models. The T3 Code list can leave out the newest model. Then the
  seat takes the newest listed model.
- An entry with a `model` and no `track` is a pin.
- When you change a `model` or a `provider`, also write a `family`. When the
  new model has another family, also write its `provider`.
- The Claude CLI and Muse list no models, so these seats use the `model` of
  the entry. Run the installer again to get new default IDs. A `model` in your
  file does not change until you edit it.

The GPT seat `sol` is now `astra`, with the model `gpt-6.3-astra` and the
track `gpt-*-astra`. If your file, or the `lead` or `council.seats` of a
Patrol config, names `sol`, change it to `astra`. Also change the `model` and
`track` that your entry sets. When the Patrol `lead` changes its model, run the
scheduled Patrol task on that model too.

To check your file, run this command in the skills folder of your host. It
prints the seats of `council`, or the error. For `review-loop`, use `reviewer`
in place of `council`.

```sh
node council/scripts/seat.mjs resolve council
```

The report of each skill gives the ID that the run used, and its `source`.

Pin `astra` to GPT-6.3 Astra:

```json
{ "models": { "astra": { "model": "gpt-6.3-astra", "family": "gpt" } } }
```

Remove Muse from the council:

```json
{ "roles": { "council": ["fable", "astra"] } }
```

Use only Claude models:

```json
{
  "models": {
    "fable": { "provider": "claude", "model": "claude-fable-5-2", "track": "claude-fable-*", "family": "claude", "effort": "high" },
    "opus": { "provider": "claude", "model": "claude-opus-5-6", "track": "claude-opus-*", "family": "claude", "effort": "high" }
  },
  "roles": {
    "reviewer": ["fable", "opus"],
    "council": ["fable", "opus"]
  }
}
```

Use a lower effort for `fable`:

```json
{ "models": { "fable": { "effort": "medium" } } }
```

To change the seats for one run, name the members, the models or the effort
in the request.

Patrol reads no defaults and ignores `track`. Your `seats.json` needs an entry
with a `model` for the lead and for each council seat of `patrol.json`. Add a
`track` to each entry that `council` and `review-loop` must keep current.
[skills/patrol/SKILL.md](skills/patrol/SKILL.md) gives the Patrol setup, also
for one model family.

## Updates

Pull this repository and run the installer again with the options of your
install. Before you update, read the
[release notes](https://github.com/lgmr-dev/sentinel/releases). Some releases
need more steps.

## Known limits

- The installer does not prove that a session loaded the rules. A custom agent
  can ignore the user files.
- Codex reads `AGENTS.override.md` in place of `AGENTS.md` when both exist.
- `patrol` ignores `sentinel.attribution`. Its issues, labels and branches
  name the tool, and its log issue names the models.
- T3 Code does not show Kiro skills in its `/` and `$` menus
  ([pingdotgg/t3code#31645](https://github.com/pingdotgg/t3code/issues/31645)).
  The Kiro session still lists them.
- By default, a Kiro custom agent gets the installed skills without a
  `skill://` entry
  ([kirodotdev/Kiro#11019](https://github.com/kirodotdev/Kiro/issues/11019)).
  If you set `chat.disableInheritingDefaultResources` to `true`, add an entry
  such as `skill://~/.kiro/skills/*/SKILL.md` to the `resources` of the agent.
  The [Kiro skills page](https://kiro.dev/docs/skills/) says that a custom
  agent always needs the entry
  ([kirodotdev/Kiro#11515](https://github.com/kirodotdev/Kiro/issues/11515)).

## Change Sentinel

[AGENTS.md](AGENTS.md) gives the commands and the rules for a change.

[`.github/rulesets/`](.github/rulesets/) holds the desired rulesets of this
repository, and each file says `active`. A checked-in file does not prove the
live settings. Live, `Protect main: review` and `Protect main: owner updates`
are disabled on purpose. The owner's scheduled maintenance agent merges
Renovate PRs with the owner's credentials, and it can merge only while these
two rulesets are disabled. It never uses `--admin` or a bypass.
`Protect main: integrity` and `Protect release tags` stay active.

## License

Sentinel uses the [MIT license](LICENSE). The imported skills keep their
licenses. See [THIRD_PARTY.md](THIRD_PARTY.md).
