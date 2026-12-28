# Backlog

Candidates, not commitments. [How scoring, sorting, and shipping work](#backlog-rules)

## 🎯 Next up

| Score | Ref | Item | Domain | Effort | Value | Now |
| --- | --- | --- | --- | --- | --- | --- |
| 5 | 1 | [Prefix Refs so they don't compete with scores](#prefix-refs-so-they-dont-compete-with-scores) | Skills | M | L | — |

---

## 🧭 By domain

### Skills

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 5 | 1 | [Prefix Refs so they don't compete with scores](#prefix-refs-so-they-dont-compete-with-scores) | improvement | M | L | — | — |

### Packaging & Docs

No open items.

---

## 📝 Open

### Skills

#### Prefix Refs so they don't compete with scores

**Ref:** 1
**Type:** improvement
**Depends:** —
**Why** — In the tables, the bare Ref number sits right beside the score, so the two can be misread as one value. A short prefix (for example `R1` or `B1`) makes the Ref easy to tell apart.
**Notes:** Open question: which prefix, `R` or `B`. The prefix is display only. The stored number stays the permanent ID, so `scripts/backlog.mjs` must still parse Refs and Depends cells that carry the prefix, and must accept bare numbers in older backlogs. Also update the table examples in the skill docs and `tests/backlog.test.mjs`.

### Packaging & Docs

---

## Backlog rules

### Scoring and order

Items are grouped by primary domain, with one table per domain covering every item type.

- **Score**: (value points × 2) + effort points + 1 for each open item that lists this one under Depends + 20 if Now is set. Higher goes first.
- **Ref**: a permanent ID assigned in the order items were added. Never renumber or reuse one.
- **Type**: feature | improvement | bug | cleanup | known issue | limitation
- **Effort**: S = single turn (5), M = full session (3), L = a few sessions (1), XL = too big to start; split it first (0)
- **Value**: H = high user impact (5), M = moderate (3), L = polish / upkeep (1)
- **Depends**: Ref(s) of other open backlog items that must ship first, or `—`. An item with anything here is blocked.
- **Now**: a short reason the item can't wait, such as `security`, `broken`, or `due 2027-01-15`; otherwise `—`. If a Now item is blocked, the items blocking it become Now too (`blocks 12`).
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
