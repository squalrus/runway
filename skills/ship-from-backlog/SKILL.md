---
name: ship-from-backlog
description: Ship a backlog item — create a version branch, write the changelog entry, bump the version, build, commit, push, and open a PR. Use when the user signals readiness to release — "ready to commit", "ship this", "let's push", "time to release", "I'm done with X".
when_to_use: ready to commit, ship this, push it, time to release, let's release, done with, commit and push, ship it, release this, I'm done
argument-hint: "[item title or Ref]"
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/backlog.mjs" *)
model: haiku
---

If what's shipping isn't clear from context, ask in one sentence before proceeding.

When invoked without any parameters or details, start by scanning BACKLOG.md for items that have already been completed (e.g. the work landed in a recent commit but the entry was never removed). Use that completed item as the thing to ship: remove it from BACKLOG.md and record it in CHANGELOG.md as part of the steps below.

Also diff the changes being shipped (`git diff main`, `git status`) against the backlog item(s) found above. Some or all of the changed files may not correspond to any backlog entry — ad hoc fixes, refactors, dependency bumps, docs tweaks picked up along the way. Those still need to ship with a changelog entry: classify each by what it actually does (Added / Changed / Fixed / Removed) and write a user-facing summary, exactly as you would for a backlog item. Don't let untracked-by-the-backlog changes go unrecorded.

**Exception: backlog upkeep never gets a changelog entry.** Adding, editing, rescoring, splitting, reordering, or removing items in BACKLOG.md is routine planning, not a change to the project. Commit those edits with the release, but leave them out of CHANGELOG.md, and don't mention them inside other entries. Changes to software that itself manages backlogs still count as normal changes.

If backlog upkeep is the only thing to ship, there's no release: say so, offer to commit BACKLOG.md without a version bump or changelog entry, and skip the steps below.

Before starting the automated branch/commit/push/PR sequence, ask the user whether they want to test, validate, or fix anything first, or are ready to proceed now. Wait for their answer — do not start the steps below until they confirm they're ready.

**Steps — run in order, do not skip:**

1. If CHANGELOG.md does not exist, invoke `bootstrap-changelog` first. Read CLAUDE.md for the `## Version tracking` section to determine where the version is stored. Then read the current version from the appropriate source:
   - A file CLAUDE.md names, such as `package.json` → its version field
   - `VERSION` file → file contents
   - CHANGELOG.md only → latest `## [X.Y.Z]` heading (or `0.0.0` if no entries yet)

   Also read BACKLOG.md to find the item and its type. Stop once you have the item type and current version.

2. **Semver bump:** feature → minor (reset patch); bug / improvement / cleanup / known issue / limitation → patch; breaking change → major (reset minor + patch). Confirm with the user if ambiguous.

3. `git switch -c vX.Y.Z main`

4. **CHANGELOG.md** — insert a new block at the top (below the heading and intro):
   ```
   ## [X.Y.Z] — YYYY-MM-DD
   ### Added / Changed / Fixed / Removed
   - **Name.** User-facing summary of what changed and why. (Ref R12; `src/file.tsx`, …)
   ```
   Only include subsections with entries. Use today's date. Include the item's Ref if it has one, keeping the word "Ref" in front of it, so `add-to-backlog` never reuses it. If its detail section has an `**Issue:**` line, add the number too: `(Ref R12, issue #34; …)`. Never write "Ref" directly in front of an issue number. Cover *every* shipping change here — both the backlog item(s) being shipped and any other classified changes found in the diff that weren't tracked as backlog entries, except backlog upkeep — grouped into the right Added/Changed/Fixed/Removed subsection alongside them.

5. **BACKLOG.md** — first note the issue numbers on each shipping item's `**Issue:**` line; step 10 needs them, and removing the item deletes them. Then, for each item being shipped, run `node "${CLAUDE_PLUGIN_ROOT}/scripts/backlog.mjs" remove <Ref>`. It removes the row and detail section, unblocks items that were waiting on it, and updates scores, order, and Next up, so don't edit those by hand.

   If it reports an older layout, it changed nothing: remove the item's table row (match on the display text) and its detail section yourself. If that leaves the table empty, replace it with the placeholder wording the file already uses. Keep the section heading, and touch nothing else.

6. **Docs** — update only where reality changed: CLAUDE.md (new patterns/gotchas), CONTRIBUTING.md (schema/RLS/env/scripts), README.md (user-visible changes, tech stack and dashboard links, local setup), FAQ/Privacy/Terms/Press (copy claims), robots.txt (new routes). Skip if none apply.

7. Bump the version in whichever location CLAUDE.md documents:
   - A file CLAUDE.md names, such as `package.json` → set the version field only (in every file it lists)
   - `VERSION` file → overwrite with the new version string only
   - CHANGELOG.md only → skip this step; the new entry added in step 4 is the version record

8. Run the project's build or check command (from CLAUDE.md or its manifest, such as `npm run build`; skip if it has none) — fix any errors before continuing. Do not commit a broken build.

9. Stage all changed files. Commit: `git commit -m "vX.Y.Z — short description"`

10. `git push -u origin vX.Y.Z`, then `gh pr create --base main --fill`. If step 5 found linked issues, add a body that closes them when the PR merges, repeating the keyword for each: `--body "One-sentence summary. Closes #34, closes #35."`. For an issue marked `(part)`, write `Part of #34` instead, which leaves it open. Don't close issues directly. Assume `gh` is installed and signed in: don't check for it or ask first. If the command fails, report its error. Finish with the PR link and the issues that merging it will close.
