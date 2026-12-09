# Sources and licenses

Sentinel uses the [MIT license](LICENSE). Each imported skill keeps the license
files of its source in its folder. The Vercel skills are the exception, because
their source has no license file. `upstream/lock.json` records the revision and
the SHA-256 of each imported file. A file that Sentinel changed also has a
`local` SHA-256 in the lock.

| Skills | Source | License |
|---|---|---|
| babysit-pr, council, file-pr, full-send, full-stop, leaving-pr-comments, modernize, review-loop (from `sol-loop`, with local changes. `node tools/upstream.mjs --update` merges each upstream change.) | [t3dotgg/tstack](https://github.com/t3dotgg/tstack) | MIT |
| technical-writing, statechart | [cursor/plugins](https://github.com/cursor/plugins/tree/main/pstack) (pstack) | MIT |
| impeccable | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Apache 2.0, with `NOTICE.md` |
| frontend-design | [anthropics/skills](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | Apache 2.0 |
| react-best-practices, react-composition-patterns | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | MIT (declared, no license file upstream) |

The README of vercel-labs/agent-skills and the frontmatter of each skill
declare the MIT license. [Issue #387](https://github.com/vercel-labs/agent-skills/issues/387)
asks for a license file. When upstream adds one at the repository root, map it
to both folders in `upstream/imports.json`. Sentinel changes only the `name` of
each skill: `vercel-react-best-practices` becomes `react-best-practices`, and
`vercel-composition-patterns` becomes `react-composition-patterns`.

Impeccable bundles two parts under the MIT license without their license
text. Sentinel adds these texts to the Impeccable folder. `PLATFORM-LICENSE`
covers the iOS and Android references from ehmo's
[platform-design-skills](https://github.com/ehmo/platform-design-skills).
`SCREENSHOT-LICENSE` covers `scripts/modern-screenshot.umd.js` from
[modern-screenshot](https://github.com/qq15725/modern-screenshot).

Sentinel keeps the T3 Code routes of the tstack skills and adds commands for
the other CLIs. `pr-wait` runs on Windows, and it waits for the requested
reviewers instead of named review bots. Council and review-loop stop after 10
rounds by default. When a seat reaches a usage limit, council continues with
the other seats, and review-loop takes the next reviewer. Council and review-loop start each reviewer at high effort by default. The Impeccable skill has one
added note about updates, and that note says that Sentinel added it.

`technical-writing` holds the pstack `unslop` skill as `unslop.md`, and adds a
section to rewrite existing text in STE with `ste-lint`. Sentinel removes
`disable-model-invocation` from the pstack skills and writes new descriptions,
so that agents can load them. It replaces the Cursor model routes with the
subagents of the host, and the `.cursor` folders with the project skill folders
of each host. `statechart` reports a replayed violation as a bug.

Sentinel adds `seats.json` and `scripts/seat.mjs` to council. Council runs the
seats of the `council` role, one seat each, and `seats.json` holds the
defaults. It uses only the members that the user names. It fills extra seats
with copies in the order of the user's list, and it checks the `PATH` for each
CLI. It has a design mode. It puts its results in the description of a PR only
when the task lets it change that PR.

File-pr, council, review-loop and leaving-pr-comments write no attribution when
`git config --get sentinel.attribution` prints `off`.

Sentinel wrote beast-ui, cleanup, doc-view, no-comments, tldr and untangle.
The keep list of no-comments comes from the Comment Sicko agent of pstack.

Beast-ui runs the Impeccable playbooks in
a fixed order. Doc-view uses Impeccable, Frontend-design and Beast-ui.
