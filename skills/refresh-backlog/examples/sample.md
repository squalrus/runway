# Example: refresh-backlog

## Invocation

```
/refresh-backlog
```

Runs only when typed; Claude doesn't start it on its own. `/add-to-backlog` and `/ship-from-backlog` already refresh as they go, so use it after editing BACKLOG.md by hand, or once to convert an older backlog.

## After a manual edit

You changed Ref 4 from low to high value.

**Claude reports:** "Ref 4 went from 7 to 15 and is now first in Reports and in Next up. Next up: 4, 3, 1, 2."

## Converting an older backlog

**Claude reports:** "Converted BACKLOG.md: 27 items now have Refs and scores, Next up and the tables are at the top, and the rules are at the bottom. Your sequencing note is under Project notes. The tables are still grouped by type. Want me to regroup them as Gameplay, Online, and Art?"

## Notes

- Needs [Node.js](https://nodejs.org).
- Item text, existing Refs, and extra sections are kept.
- Nothing is committed.
