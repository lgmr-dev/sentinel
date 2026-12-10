# Security

Report a security problem in private. Open the
[Sentinel security advisories](https://github.com/lgmr-dev/sentinel/security/advisories)
and select **Report a vulnerability**. Do not open a public issue
that shows a secret or a private path.

The installers copy files. They run no code from the imported skills.
`upstream/lock.json` records the SHA-256 of each imported file. CI compares
the files with the lock and with the pinned upstream revisions.

Fixes go to `main` and to the next release.
