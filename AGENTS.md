# Sentinel

## Commands

- `make test` runs all tests. It needs Node 24 or later.
- `node --test --test-global-setup=tests/tmpdir-setup.mjs tests/seat.test.mjs`
  runs one test file.
- `make lint` needs `shellcheck` and the network.
- `make check` compares the imported files with `upstream/lock.json`.
- `make eval ARGS="--case tldr-long-reply"` runs one eval case with your
  Claude Code and Codex logins. It uses the quota of your subscriptions. Run
  it only when the task allows that use. `--case` matches each case name that
  contains the text.
- `make hooks` turns on the privacy hooks of `tools/hooks` in a clone.
- `node tools/upstream.mjs --update` imports new upstream revisions of the
  files in `upstream/lock.json`.

## Rules

- Edit `rules/AGENTS.md` only when the user asks. The installers copy it into
  each host file without a change. A change reaches the machines of the
  repository owner only through a published GitHub release. Their dotfiles
  install the latest release.
- Change `tools/install` and `tools/install.ps1` in the same commit. They must
  write the same bytes. Without `pwsh`, `make test` on Linux or macOS skips
  the PowerShell installer, but CI runs it.
- Keep the write order of the output style in the installers. A first install
  writes `.sentinel-owned` before `sentinel.md`. An update writes
  `sentinel.md` first. Then the next run accepts an interrupted install.
- Branch protection needs only the `ci` job of `.github/workflows/ci.yml`.
  Add each new job to the `needs` list of the `ci` job and to the result check
  in its step.
- If a test fixture trips a gitleaks rule, allowlist that exact value in
  `.gitleaks.toml`. Do not allowlist a whole path.
- `tests/seat.test.mjs` reads the four JSON examples in the `## Seats` section
  of `README.md`, in their order. Keep the `## Seats` heading.
