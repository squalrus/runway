# CLAUDE.md

## Working with the backlog

[BACKLOG.md](./BACKLOG.md) tracks proposed work. Items are candidates, not commitments.

When shipping a backlog item: branch off `main` as `vX.Y.Z`, move the entry to CHANGELOG.md, bump the version, run `claude plugin validate .` and `node --test` (there is no build), commit, push, then open a PR with `gh pr create`. GitHub Actions runs the same two checks on the PR.

## Version tracking

Version is tracked in `.claude-plugin/plugin.json` (the `version` field). Projects that installed the plugin only receive an update when it changes, so bump it on every release.

## Skills

Each skill is `skills/<name>/SKILL.md`, found automatically; no manifest entry is needed. Skills use `scripts/backlog.mjs` for scores, sorting, Refs, and Next up; it also holds the BACKLOG.md template and rules text, so change them there. This repo is the only source: don't copy skills into `~/.claude/skills`, because they then show up twice in projects that install the plugin.
