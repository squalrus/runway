---
name: pick-from-backlog
description: Pick an item (or items) from the backlog (BACKLOG.md) and start implementing it. Use when the user wants to start work on backlog work — "what should I work on next", "let's pick something from the backlog", "start on X", "pick a backlog item".
when_to_use: pick from backlog, what's next, what should I work on, start on, let's build, work on this, implement from backlog, next backlog item, pick something to build
argument-hint: "[item title or Ref]"
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/backlog.mjs" *)
---

If BACKLOG.md does not exist, tell the user there's nothing to pick from yet and stop — suggest `add-to-backlog` once they have ideas worth tracking.

Read BACKLOG.md in full: the tables and the sort rule the file documents (by default: score high→low, then effort S→XL, then value H→L, then fewest dependencies) and the detail sections under Open (for **Why** / **Notes**).

**Selecting the item:**
- If the user named a specific item, or it's clear from context which one(s) they mean, locate it by title or Ref across the tables and detail sections.
- Otherwise, propose 2-3 candidates from the top of the Next up list. If the backlog has no such list, rank across all tables by its sort rule, skipping items whose Depends lists something still open. For each, give score and Now reason (if the backlog has them), type, effort, value, and a one-line "why" so the user can choose with real information. Wait for their pick — do not assume which one to start.
- The user may pick more than one related item to implement together; treat that as a single scope once confirmed.
- If the chosen item depends on something still open, say so and suggest starting with that instead.

**Briefing before writing code:**
Summarize the chosen item's **Why** and **Notes** back to the user in a sentence or two so you're aligned on scope before starting. If Notes surfaces open questions or dependencies, resolve those with the user now rather than guessing mid-implementation.

**Splitting XL items:**
If the chosen item's effort is XL, propose splitting it into S, M, and L items before writing code, and wait for the user's answer. If they'd rather not split, start it as is. Start L items without proposing a split. If they agree, update BACKLOG.md:
- Add each piece as its own row (score `?`) and detail section, with "Split from Ref RN" in its Notes (N is the original's number). The first new Ref is the one printed by `node "${CLAUDE_PLUGIN_ROOT}/scripts/backlog.mjs" next-ref`; count up from there. Carry over the original's Now reason and Depends where they apply. If it has an `**Issue:**` line, copy it to every piece, adding `(part)` after the link on all but the piece that should ship last, so the issue closes only when the work is done.
- Point anything that depended on the original at the pieces it needs.
- Remove the original with `node "${CLAUDE_PLUGIN_ROOT}/scripts/backlog.mjs" remove RN`. This also updates scores, order, and Next up. If it reports an older layout, make those changes by hand.
- Start with the first unblocked piece.

**Starting the work:**
- Break the item into concrete implementation steps in a task list if it's larger than a single change.
- Implement on the current branch. This skill does not create release branches or touch versioning or CHANGELOG.md — `ship-from-backlog` handles that when the work is ready to ship.
- Apart from a split, leave the BACKLOG.md entry in place; it's removed when the item ships, not when work starts. Backlog edits, such as a split or new items found along the way, never get a changelog entry.

State in one line which item you're starting and what the first concrete step is.
