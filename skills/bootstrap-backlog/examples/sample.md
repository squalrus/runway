# Example: bootstrap-backlog

> **Internal skill** — not invoked directly by the user.
> Called automatically by `add-to-backlog` when BACKLOG.md is missing.

## When it runs

A user triggers `/add-to-backlog` on a project that has no `BACKLOG.md`. Claude invokes `bootstrap-backlog` first, then continues with the add-to-backlog flow.

## What it creates

**BACKLOG.md** — scaffolded with:
- An empty Next up list
- One empty section per domain, or a single `General` section
- An `## Open` detail section with matching domain headings
- Rules at the bottom of the file, linked from the top: scoring and sort order, then shipping steps

**CLAUDE.md** — either created or appended with a `## Working with the backlog` section linking to BACKLOG.md and summarizing the shipping workflow.

## Notes

- Safe to call multiple times — it checks for existing files before writing.
- Does not create duplicate CLAUDE.md backlog sections if one already exists.
