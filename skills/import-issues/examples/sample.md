# Example: import-issues

## Invocation

```
/import-issues
/import-issues 12 15
/import-issues bug
```

Or ask in plain English: "check GitHub for new issues".

## Sample interaction

**Claude asks:** "4 open issues; R3 already tracks #9. Which of these should I do?

1. Add #12 Export fails on empty reports: bug, S, H
2. Add #15 Dark mode: feature, M, M
3. Close #7 Rename tabs: shipped in v0.3.0"

**You:** "1 and 3"

**The new item's detail section:**

```
#### Export fails on empty reports

**Ref:** R13
**Type:** bug
**Depends:** —
**Issue:** [#12](https://github.com/owner/repo/issues/12)
**Why** — Exporting a report with no rows shows an error instead of an empty file.
**Notes:** Reported on 0.3.0. Likely the row check in `src/export.ts`.
```

**Claude reports:** "Added R13 (score 15) from #12 and closed #7. Next up: R13, R9, R4."

## When it ships

`/ship-from-backlog` records `(Ref R13, issue #12)` in the changelog and puts `Closes #12` in the pull request. GitHub closes the issue when the pull request merges.

## Notes

- Needs the [GitHub CLI](https://cli.github.com), signed in, and [Node.js](https://nodejs.org).
- An issue is only closed or commented on if you approve it.
