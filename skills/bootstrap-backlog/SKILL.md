---
name: bootstrap-backlog
description: One-time scaffolding of BACKLOG.md and a CLAUDE.md backlog section for projects that have neither. Called by add-to-backlog when BACKLOG.md is missing — not triggered directly from conversation.
user-invocable: false
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/backlog.mjs" *)
---

Create BACKLOG.md by running `node "${CLAUDE_PLUGIN_ROOT}/scripts/backlog.mjs" init`. This writes the empty tables and the rules.

If the project has clear areas (for example, separate apps or major features), pass 2–4 of them as domain names, each in quotes: `init "Web app" "API"`. Otherwise pass none, and it creates a single `General` domain.

Then check CLAUDE.md:

- If it does not exist, create it:

```markdown
# CLAUDE.md

## Working with the backlog

[BACKLOG.md](./BACKLOG.md) tracks proposed work. Items are candidates, not commitments.

When shipping a backlog item: branch off `main` as `vX.Y.Z`, move the entry to CHANGELOG.md, bump the version where `## Version tracking` says, build, commit, push, then open a PR with `gh pr create`.
```

- If it exists but has no reference to BACKLOG.md, append:

```markdown
## Working with the backlog

[BACKLOG.md](./BACKLOG.md) tracks proposed work. Items are candidates, not commitments.

When shipping a backlog item: branch off `main` as `vX.Y.Z`, move the entry to CHANGELOG.md, bump the version where `## Version tracking` says, build, commit, push, then open a PR with `gh pr create`.
```

Report which files were created or updated, then return to the caller.
