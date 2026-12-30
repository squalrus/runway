# Backlog

Candidates, not commitments. [How scoring, sorting, and shipping work](#backlog-rules)

## 🎯 Next up

| Score | Ref | Item | Domain | Effort | Value | Now |
| --- | --- | --- | --- | --- | --- | --- |
| 7 | R6 | [List Runway in the plugin directory](#list-runway-in-the-plugin-directory) | Packaging & Docs | L | M | — |

---

## 🧭 By domain

### Skills

No open items.

### Packaging & Docs

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 7 | R6 | [List Runway in the plugin directory](#list-runway-in-the-plugin-directory) | improvement | L | M | — | — |

---

## 📝 Open

### Skills

### Packaging & Docs

#### List Runway in the plugin directory

**Ref:** R6
**Type:** improvement
**Depends:** —
**Why** — People could find Runway in the directory instead of needing to know its GitHub repo. The directory's checks currently reject it.
**Notes:**
Skipping the directory is the choice for now. To be accepted, Runway needs all of these:
- **Script (decide first):** the directory accepts scripts only from Verified organizations, and the skills depend on `scripts/backlog.mjs` for Refs, scores, sorting, and Next up. Either become a Verified organization (Anthropic chooses; see the directory's Help & appeals page) or replace the script with written rules, which is less reliable and loses most of the test coverage.
- **New name** (`NAME_BRAND_EXACT`, `NAME_CONFUSABLE`): "runway" belongs to the directory publisher Runway and is too close to its "runway-team" connector. Change `name` in `plugin.json` to something that resembles neither. If a draft or submission exists under the old name, remove it and submit again. Renaming affects current users: they'd have to reinstall, and the marketplace entry, `enabledPlugins`, README commands, and `runway:` skill prefix would change, so treat it as a breaking release with upgrade steps.
  - **Names under consideration (undecided):** the leading option is `squalrus-backlog@squalrus`, with `squalrus` as the marketplace and `squalrus-backlog` as the plugin. The marketplace name leaves room for more plugins, and the plugin name says what it does, though the skill prefix gets longer (`/squalrus-backlog:add-to-backlog`). The alternative is `squalrus` for both, which is shorter but doesn't describe the plugin.
  - **If renaming:** only the plugin's name was flagged, but change both names in one release (2.0.0) so people reinstall once. Run the directory's validator on the new name before announcing it. The GitHub repo can stay `squalrus/runway`. The rename could ship before the rest of this item, while fewer people have Runway installed.
- **Tool grants** (`LOCAL_CODE_TOOL_GRANT`, `ALLOWED_TOOLS_BROAD`): without verification, `allowed-tools` can list only Read, Grep, Glob, and LS. Remove the `backlog.mjs` grant from add-to-backlog, bootstrap-backlog, import-issues, pick-from-backlog, refresh-backlog, setup-project, and ship-from-backlog. Also remove the `gh issue` grants from import-issues. If the script stays, users may get permission prompts. This also clears the `ALLOWED_TOOLS_ENTRY_NOT_PLAIN` note.
- **Repo-only files:** `.claude/settings.json`, `CLAUDE.md`, and the tests are rejected too. Move the plugin into a subfolder, point `source` in `marketplace.json` at it, submit that folder, and update the paths in the tests, CLAUDE.md, and README. This also clears the warning that a root `CLAUDE.md` isn't loaded.
- **License** (`LICENSE_MISSING`): added in 1.4.4. Keep `license` in `plugin.json` when the plugin moves to a subfolder.

Recommended, not required:
- **Icon:** add a square PNG at `.claude-plugin/icon.png`, or a square JPEG at `.claude-plugin/icon.jpg` with `icon` in `plugin.json` set to it. Use 512 to 2048 px per side, under 2 MB, not SVG or WebP. Add it before first saving or submitting the plugin in the developer portal, because later changes don't update the listing.

---

## Backlog rules

### Scoring and order

Items are grouped by primary domain, with one table per domain covering every item type.

- **Score**: (value points × 2) + effort points + 1 for each open item that lists this one under Depends + 20 if Now is set. Higher goes first.
- **Ref**: a permanent ID such as `R12`, assigned in the order items were added. Never renumber or reuse one.
- **Type**: feature | improvement | bug | cleanup | known issue | limitation
- **Effort**: S = single turn (5), M = full session (3), L = a few sessions (1), XL = too big to start; split it first (0)
- **Value**: H = high user impact (5), M = moderate (3), L = polish / upkeep (1)
- **Depends**: Ref(s) of other open backlog items that must ship first, or `—`. An item with anything here is blocked.
- **Now**: a short reason the item can't wait, such as `security`, `broken`, or `due 2027-01-15`; otherwise `—`. If a Now item is blocked, the items blocking it become Now too (`blocks R12`).
- **Sort rule**: score (high→low), then effort (S→XL), then value (H→L), then number of dependencies (fewest first). Applied within each domain table.
- **Next up**: the first five unblocked items across all domains, by the same sort rule.
- **Large items**: L items can be started as they are. Split an XL item into S, M, and L items before starting it, so each piece gets its own score.

After editing by hand, run `/refresh-backlog` to update scores, order, and Next up.

### Shipping a backlog item

1. Branch off `main` named for the target version (`vX.Y.Z`). Never commit directly to `main`.
2. Move the entry to CHANGELOG.md with a version block (date, classification, user-facing summary). Remove it from here.
3. Update docs where reality changed (README, CONTRIBUTING, etc.).
4. Pick the version by semver: feature → minor; bug / improvement / cleanup → patch; breaking → major.
5. Bump `version` in `.claude-plugin/plugin.json`.
6. Run `claude plugin validate .` and `node --test` as the correctness gate.
7. Commit and push the branch, then open a PR with `gh pr create`. If an item has an **Issue** line, put `Closes #N` in the PR description so merging closes it.
