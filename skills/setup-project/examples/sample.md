# Example: setup-project

## Invocation

```
/setup-project
/setup-project dark green, 🌲
```

Runs only when typed; Claude doesn't start it on its own.

## New project

**Claude asks:** "The theme and an empty backlog are in place. I found 3 things worth tracking. Which should I add?

1. Handle expired sessions: bug, S, H (`src/auth.ts:42`, TODO)
2. Export to CSV: feature, M, M (issue #7)
3. Add offline support: feature, L, M (README, "What's next")"

**You:** "1 and 2"

**Claude reports:** "Set up 🌲 Trailhead with dark green `#14532d`. Created BACKLOG.md with 2 items and added a backlog section to CLAUDE.md. Next up: R1 Handle expired sessions, R2 Export to CSV. The README has no Tech stack section; `/refresh-readme` can add one."

## Project with a backlog

An older layout is converted and a current one is refreshed. Items that look finished are listed with the evidence, and removed only if you agree. Existing window colors are kept.

Changelog entries that only record backlog upkeep, such as "Added 3 items to the backlog", are listed too, and removed only if you agree.

## Notes

- Needs [Node.js](https://nodejs.org). GitHub issues are included when `gh` is signed in.
- Nothing is committed.
