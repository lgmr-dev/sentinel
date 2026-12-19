# Sources and licenses

Sentinel uses the [MIT license](LICENSE). Each imported skill keeps the
license files of its source in its folder. The Vercel skills are the
exception, because their source has no license file.

| Skills | Source | License |
|---|---|---|
| babysit-pr, catch-up, council, file-pr, full-send, full-stop, leaving-pr-comments, modernize, review-loop (from `sol-loop`) | [t3dotgg/tstack](https://github.com/t3dotgg/tstack) | MIT |
| technical-writing, statechart | [cursor/plugins](https://github.com/cursor/plugins/tree/main/pstack) (pstack) | MIT |
| impeccable | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Apache 2.0, with `NOTICE.md` |
| frontend-design | [anthropics/skills](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | Apache 2.0 |
| react-best-practices (from `vercel-react-best-practices`), react-composition-patterns (from `vercel-composition-patterns`) | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | MIT (declared, no license file upstream) |
| beast-ui, cleanup, doc-view, featuremap, last-call, no-comments, patrol, tldr, untangle, verify-pr | Sentinel | MIT |

The README of vercel-labs/agent-skills and the frontmatter of each skill
declare the MIT license.
[Issue #387](https://github.com/vercel-labs/agent-skills/issues/387) asks for
a license file. When upstream adds one at the repository root, map it to both
folders in `upstream/imports.json`.

Impeccable bundles two parts under the MIT license without their license
text. Sentinel adds these texts to the Impeccable folder:

- `PLATFORM-LICENSE` covers the iOS and Android references from ehmo's
  [platform-design-skills](https://github.com/ehmo/platform-design-skills).
- `SCREENSHOT-LICENSE` covers `scripts/modern-screenshot.umd.js` from
  [modern-screenshot](https://github.com/qq15725/modern-screenshot).

The keep list of `no-comments` comes from the Comment Sicko agent of pstack.
