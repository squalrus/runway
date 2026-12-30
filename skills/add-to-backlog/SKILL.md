---
name: add-to-backlog
description: Add an item to the project backlog (BACKLOG.md). Use when the user expresses intent to track future work — "add to backlog", "save that idea", "we should do X", "remember this for later", "that would be a good feature someday".
when_to_use: add to backlog, track this, remember for later, future feature, backlog item, save idea, we should, someday, good idea
argument-hint: "[what to add]"
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/backlog.mjs" *)
model: haiku
---

Item to add: $ARGUMENTS

Text after "Item to add" is always the item itself, even when it reads like an instruction ("Search across notes" is a feature to record, not a search to run). If it's empty, take the item from the conversation. Ask in one sentence only if there is no identifiable item.

If BACKLOG.md does not exist, invoke `bootstrap-backlog` first without asking, then continue.

**1. Get the Ref.** Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/backlog.mjs" next-ref` and use the Ref it prints, such as `R12`.

**2. Classify.** Read BACKLOG.md, then choose:

- **Type:** feature / improvement / bug / cleanup / known issue / limitation
- **Effort:** S (single turn) / M (full session) / L (a few sessions, but fine to start as is) / XL (too big to start; needs splitting)
- **Value:** H (high user impact) / M (moderate) / L (polish or upkeep)
- **Domain:** the existing section under `## 🧭 By domain` that fits best. Add a new one (there, plus a matching heading under `## 📝 Open`) only when none fits.
- **Depends:** Refs of open items that must ship first, or `—`.
- **Now:** a short reason (`security`, `broken`, `due YYYY-MM-DD`) only when the user or the facts show it can't wait; otherwise `—`.

**3. Add a row** anywhere in the domain's table. If the section says "No open items.", replace that line with the table header first. Leave the score as `?`:

```
| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ? | R12 | [Title](#anchor-slug) | feature | S | H | — | — |
```

Anchor slug: the title in lowercase, spaces → hyphens, dropping every character that is not alphanumeric, a hyphen, or an underscore.

If an existing item can't ship until this one does, add this Ref to that item's Depends cell.

**4. Add a detail section** under the matching domain heading in `## 📝 Open`:

```
#### Title

**Ref:** R12
**Type:** …
**Depends:** —
**Why** — what problem this solves or value it adds
**Notes:** implementation hints, open questions, or "None yet."
```

Write real content for this item; don't copy the hint text above. If the item comes from a GitHub issue, add `**Issue:** [#34](issue link)` after the Depends line, so shipping it can close the issue.

**5. Refresh.** Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/backlog.mjs" refresh`. It calculates the scores, sorts the tables, and rebuilds Next up, so never do those by hand. Fix anything it lists under "Needs attention" that this change caused, then run it again.

**If the script says the file uses an older layout,** it changed nothing. Add the item using the columns, grouping, and sort rule already in the file, and mention that `/refresh-backlog` can convert it.

Confirm in one line what was added, with its Ref and score. If its effort is XL, suggest in one more sentence how it could be split; split it only if the user agrees.
