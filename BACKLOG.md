# Backlog

Candidates, not commitments. [How scoring, sorting, and shipping work](#backlog-rules)

## 🎯 Next up

| Score | Ref | Item | Domain | Effort | Value | Now |
| --- | --- | --- | --- | --- | --- | --- |
| 9 | R6 | [List Runway in the plugin directory](#list-runway-in-the-plugin-directory) | Packaging & Docs | M | M | — |

---

## 🧭 By domain

### Skills

No open items.

### Packaging & Docs

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 9 | R6 | [List Runway in the plugin directory](#list-runway-in-the-plugin-directory) | improvement | M | M | — | — |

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
- **Decide first:** the directory accepts scripts only from Verified organizations, and the skills depend on `scripts/backlog.mjs` for Refs, scores, sorting, and Next up. Either become a Verified organization (Anthropic chooses; see the directory's Help & appeals page) or replace the script with written rules, which is less reliable and loses most of the test coverage. Skipping the directory is the choice for now.
- **Repo-only files:** `.claude/settings.json`, `CLAUDE.md`, and the tests are rejected too. Move the plugin into a subfolder, point `source` in `marketplace.json` at it, submit that folder, and update the paths in the tests, CLAUDE.md, and README.
- **Tool grants:** without verification, `allowed-tools` can list only Read, Grep, Glob, and LS. Removing the `backlog.mjs` grant from the five skills that have it means users may get permission prompts (`LOCAL_CODE_TOOL_GRANT`).
- The missing license (`LICENSE_MISSING`) was fixed in 1.4.4.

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
7. Commit and push the branch, then open a PR with `gh pr create`.
