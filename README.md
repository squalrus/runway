# Runway — Claude Code Skill Marketplace

Workflow management skills for Claude Code. Runway gives you a structured backlog and release process driven entirely by slash commands.

## Install

```
claude plugin marketplace add squalrus/runway
claude plugin install runway@runway --scope project
```

Run the first command once per computer, and the second from the root of each project that should have the skills. Project scope records the plugin in that project's `.claude/settings.json`; use `--scope local` to keep it out of git. Avoid the default user scope, which turns the skills on in every project.

To update a project later, run `claude plugin marketplace update runway`, then `claude plugin update runway@runway --scope project`.

`/ship-from-backlog` opens pull requests with the [GitHub CLI](https://cli.github.com), and assumes `gh` is installed and signed in. The backlog skills need [Node.js](https://nodejs.org) for scoring and sorting.

## Skills

| Skill | Command | Description |
| --- | --- | --- |
| [add-to-backlog](skills/add-to-backlog/SKILL.md) | `/add-to-backlog` | Capture a feature, bug, or idea in plain English — classified by type, effort, and value, written into `BACKLOG.md` |
| [pick-from-backlog](skills/pick-from-backlog/SKILL.md) | `/pick-from-backlog` | Surface candidates from `BACKLOG.md`, brief on scope and why, and start implementing |
| [ship-from-backlog](skills/ship-from-backlog/SKILL.md) | `/ship-from-backlog` | Ship a backlog item — version branch, changelog entry, version bump, build, commit, push, pull request |
| [refresh-backlog](skills/refresh-backlog/SKILL.md) | `/refresh-backlog` | Recalculate scores and order after manual edits, or convert an older `BACKLOG.md` to the current layout |
| [create-vscode-settings](skills/create-vscode-settings/SKILL.md) | `/create-vscode-settings` | Create `.vscode/settings.json` with the project's own window colors and title |

## Workflow

1. **Capture** with `/add-to-backlog` — describe the work in plain English. Claude classifies by type, effort, value, and dependencies, pulls relevant code context, and writes a scored entry into `BACKLOG.md`. Urgent items go first, then the highest scores.
2. **Pick** with `/pick-from-backlog` — Claude suggests items from the top of the backlog's Next up list, offers to split large ones, briefs you on the chosen item's scope and motivation, then starts the implementation.
3. **Ship** with `/ship-from-backlog` — Claude creates a version branch, writes the changelog entry, bumps the version, runs the build, commits, pushes, and opens a pull request.

First run of each skill bootstraps the files it needs (`BACKLOG.md`, `CHANGELOG.md`, `CLAUDE.md`) automatically.
