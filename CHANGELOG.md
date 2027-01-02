# Changelog

User-visible changes, newest first. Follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format and [semver](https://semver.org/) versioning.

## [1.5.1] — 2027-01-01

### Changed

- **Backlog upkeep stays out of the changelog.** `/ship-from-backlog` no longer writes entries for adding, editing, rescoring, splitting, or removing backlog items. Those edits still ship in the release commit. (`skills/ship-from-backlog/SKILL.md`, `skills/pick-from-backlog/SKILL.md`)
- **Changelog cleanup in setup.** `/setup-project` finds existing changelog entries that only record backlog upkeep and offers to remove them, or trim them from entries about other work. Version headings are never removed. (`skills/setup-project/SKILL.md`, `skills/setup-project/examples/sample.md`, `README.md`)

## [1.5.0] — 2026-12-30

### Added

- **Project setup command.** New `/setup-project` sets the window colors, creates or audits the backlog, and suggests first items from TODO comments, docs, and GitHub issues. It adds only the ones you approve. (`skills/setup-project/SKILL.md`)
- **README command.** New `/refresh-readme` creates or updates `README.md` with a shared set of sections, including a tech stack with dashboard links and local setup steps, and keeps the project's own sections. (`skills/refresh-readme/SKILL.md`)
- **GitHub issues in the backlog.** New `/import-issues` compares open issues with the backlog, adds or links the ones you pick, and points out any that already shipped. (`skills/import-issues/SKILL.md`)

### Changed

- **Shipping closes linked issues.** `/ship-from-backlog` records an item's issue number in the changelog and adds `Closes #12` to the pull request, so merging it closes the issue. Items that cover only part of an issue leave it open. New backlogs include this in their shipping steps. (`skills/ship-from-backlog/SKILL.md`, `skills/pick-from-backlog/SKILL.md`, `skills/add-to-backlog/SKILL.md`, `scripts/backlog.mjs`)
- **README checks at release.** `/ship-from-backlog` also updates the README's tech stack, dashboard links, and local setup when they change. (`skills/ship-from-backlog/SKILL.md`)

## [1.4.4] — 2026-12-27

### Added

- **MIT license.** Runway now has a license, so it's clear you can use, change, and share it. (`LICENSE`, `.claude-plugin/plugin.json`)
- **Marketplace setup for shared projects.** The README shows how to add the Runway marketplace to a project's settings, so Claude Code can offer the setup to people who clone it. This repo now does the same. (`README.md`, `.claude/settings.json`)
- **Local testing instructions.** The README explains how to try changes to Runway from a clone. (`README.md`)

## [1.4.3] — 2026-12-27

### Changed

- **Refs start with R.** Refs now read `R12` instead of `12`, so they don't look like scores. The numbers stay the same, plain numbers still work, and `/refresh-backlog` adds the prefix to existing backlogs. (Ref R1; `scripts/backlog.mjs`, `skills/add-to-backlog/SKILL.md`, `skills/ship-from-backlog/SKILL.md`)

## [1.4.2] — 2026-12-27

### Changed

- **Easier-to-scan backlog sections.** Next up, By domain, and Open now have icons, with a divider between every section. `/refresh-backlog` adds both to existing backlogs. (Ref 4; `scripts/backlog.mjs`)

## [1.4.1] — 2026-12-27

### Changed

- **XL effort size.** L items can now be started as they are. XL marks work that's too big to start: it scores 0 effort points, and `/add-to-backlog` and `/pick-from-backlog` offer to split it. Existing scores don't change. (Ref 5; `scripts/backlog.mjs`, `skills/add-to-backlog/SKILL.md`, `skills/pick-from-backlog/SKILL.md`)

## [1.4.0] — 2026-12-27

### Added

- **Tests on pull requests.** GitHub Actions now runs `node --test` and `claude plugin validate .` on every pull request and on pushes to `main`. (Ref 3; `.github/workflows/test.yml`)

## [1.3.1] — 2026-12-27

### Changed

- **Tables sort by Score.** A Now reason adds 20 points instead of overriding the order, so every table reads high to low by Score and urgent items still come first. `/refresh-backlog` also updates the scoring rules text in existing backlogs. (Ref 2; `scripts/backlog.mjs`)

## [1.3.0] — 2026-12-27

### Added

- **Refresh backlog command.** New `/refresh-backlog` recalculates scores, order, and Next up after manual edits, and converts an older `BACKLOG.md` to the current layout. Custom layouts are left unchanged until you agree to a restructure. (`skills/refresh-backlog/SKILL.md`)
- **VS Code settings command.** New `/create-vscode-settings` creates `.vscode/settings.json` with the project's own window colors and title. Runway now has its own, too. (`skills/create-vscode-settings/SKILL.md`, `.vscode/settings.json`)
- **Next up, Now, and splitting.** Backlogs open with the top five unblocked items, urgent items can be flagged Now to go first, and large items are offered for splitting before work starts. (`skills/add-to-backlog/SKILL.md`, `skills/pick-from-backlog/SKILL.md`)

### Changed

- **Single backlog score.** Each table starts with one score: value counts twice, effort once, plus 1 for each open item that depends on it. Ties sort by effort, then value. (`scripts/backlog.mjs`)
- **Scripted bookkeeping.** A tested Node script now handles Refs, scores, sorting, dependencies, and Next up, so the backlog skills require Node.js. Run `/refresh-backlog` once in each project with an older backlog. (`scripts/backlog.mjs`, `tests/backlog.test.mjs`)
- **Rules at the bottom.** Backlog rules now sit below the items, linked from the top. (`BACKLOG.md`, `scripts/backlog.mjs`)
- **GitHub CLI assumed.** `/ship-from-backlog` no longer asks whether `gh` is installed. (`skills/ship-from-backlog/SKILL.md`)
- **Per-project install.** The README now recommends project scope, so the skills only appear where you want them. (`README.md`)
- **Plugin manifest.** The version now lives in `.claude-plugin/plugin.json`, and skills are found automatically instead of being listed in the marketplace file. (`.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `CLAUDE.md`)

## [1.2.1] — 2026-06-08

### Changed

- **README skill descriptions.** Rewrote the skill table descriptions and workflow steps for clarity — each entry now surfaces what Claude does (classifies, ranks, briefs) rather than just naming the action. (`README.md`)

## [1.2.0] — 2026-06-07

### Added

- **pick-from-backlog skill.** New `/pick-from-backlog` command that reads BACKLOG.md, helps choose item(s) to start on (ranked by the backlog's own value/effort ordering when ambiguous), briefs on the chosen item's Why/Notes, and kicks off implementation with TodoWrite. Branching and versioning stay with `ship-from-backlog`. (`skills/pick-from-backlog/SKILL.md`, `.claude-plugin/marketplace.json`, `README.md`)

### Changed

- **Changelog coverage for non-backlog changes.** `/ship-from-backlog` now diffs the shipping changes against the backlog item(s) being shipped and classifies any other changes (ad hoc fixes, refactors, docs, etc.) into the changelog alongside the backlog entries, so nothing ships unrecorded. (`skills/ship-from-backlog/SKILL.md`)

## [1.1.0] — 2026-06-07

### Added

- **Skill PR opening.** The ship workflow can now open pull requests via `gh pr create` after pushing the release branch, with a pre-flight check so users can test, validate, or fix things before the automated sequence runs. Requires the GitHub CLI. (`skills/ship-from-backlog/SKILL.md`, `skills/bootstrap-backlog/SKILL.md`, `BACKLOG.md`, `CLAUDE.md`)

### Changed

- **Backlog scanning on bare invocation.** When `/ship-from-backlog` runs without parameters, it now scans BACKLOG.md for items that already landed but were never removed, and ships that item. (`skills/ship-from-backlog/SKILL.md`)
