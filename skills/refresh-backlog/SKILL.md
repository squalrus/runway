---
name: refresh-backlog
description: Recalculate BACKLOG.md's scores, sort order, and Next up list, or convert an older backlog to the current layout.
disable-model-invocation: true
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/backlog.mjs" *)
---

If BACKLOG.md does not exist, say so, suggest `/add-to-backlog`, and stop.

Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/backlog.mjs" refresh`.

**If it reports an older layout,** run the same script with `convert` instead. It moves the tables to the top and the rules to the bottom, gives items Refs and scores, and leaves item text alone. Then:

- It prints the rules text it replaced. If any of that is specific to this project and isn't covered by the standard rules, add it back under `### Project notes` in `## Backlog rules`.
- If the shipping steps describe the old layout (such as removing a row from "its type table"), update those words.
- If the sections are named after types (Features, Improvements), suggest 2–5 domains and which items belong in each. Regroup only if the user agrees, then run `refresh` again.

**If `convert` says the layout can't be converted automatically,** it changed nothing. Describe how the file is organized and what converting it would involve, then ask before restructuring it by hand.

**Needs attention:** fix what the file itself makes clear, such as a missing detail section you can write from the row and its context, then run `refresh` again. Ask about anything that needs a decision, such as a dependency on an item that no longer exists.

Finish with a short summary: what changed, what still needs attention, and the Next up list. Don't commit; the user can review the diff.
