# Example: add-to-backlog

## Invocation

```
/add-to-backlog CSV export for the reports page
```

Or auto-triggered by phrases like: "we should add dark mode someday", "save this idea", "add to backlog".

## Sample interaction

**User:** "We should add CSV export to the reports page."

**Claude classifies:** feature, effort M (3), value H (5), so score 5 × 2 + 3 = 13; domain Reports, no dependencies, not urgent. Scheduled report emails (R7) needs it first, so it gains 1 point: 14. The highest Ref so far is R11, so this is R12.

**Claude adds a row to the Reports table, and the script scores and sorts it:**

| Score | Ref | Item | Type | Effort | Value | Depends | Now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 31 | R9 | [Fix totals rounding](#fix-totals-rounding) | bug | S | M | — | broken |
| 14 | R12 | [CSV export for reports](#csv-export-for-reports) | feature | M | H | — | — |
| 13 | R7 | [Scheduled report emails](#scheduled-report-emails) | feature | M | H | R12 | — |
| 7 | R4 | [Rename report tabs](#rename-report-tabs) | improvement | S | L | — | — |

**The script also rebuilds Next up.** R7 is left out because it's blocked:

| Score | Ref | Item | Domain | Effort | Value | Now |
| --- | --- | --- | --- | --- | --- | --- |
| 31 | R9 | [Fix totals rounding](#fix-totals-rounding) | Reports | S | M | broken |
| 14 | R12 | [CSV export for reports](#csv-export-for-reports) | Reports | M | H | — |
| 7 | R4 | [Rename report tabs](#rename-report-tabs) | Reports | S | L | — |

**And the detail section, under `## 📝 Open` → `### Reports`:**

```
#### CSV export for reports

**Ref:** R12
**Type:** feature
**Depends:** —
**Why** — Users can't currently get report data out of the app for use in spreadsheets.
**Notes:** Trigger from the Reports page toolbar. Use the existing data-fetching layer.
```

**Claude confirms:** "Added 'CSV export for reports' (R12, score 14) to Reports as a high-value, medium-effort feature."

## Notes

- If BACKLOG.md doesn't exist, `bootstrap-backlog` is called automatically first.
- Sort order: score high→low (a Now reason adds 20 points, so urgent items come first), then effort S→XL, then value H→L, then fewest dependencies.
- A backlog that documents its own columns or sort rule keeps them.
