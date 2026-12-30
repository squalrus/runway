---
name: refresh-readme
description: Create README.md, or bring an existing one up to date with the shared section standard (summary, live link, tech stack with dashboard links, develop locally, deployment, docs) while keeping the project's own sections. Use when the user asks to write, update, standardize, or check a project's README.
argument-hint: "[what to focus on]"
---

Create or update README.md at the repo root. Anything the user passed as an argument narrows the work to that part.

If the repo is a GitHub profile (named the same as its owner), or the README belongs to someone else's project (a fork or an unmodified template's docs), say so and ask before changing it. A leftover starter-template README in the user's own project is fine to replace.

## Shared sections

Use these headings, in this order. Leave out a section that doesn't apply; never add an empty one or a placeholder.

| Section | Include | Contents |
| --- | --- | --- |
| `# Name` | always | Badges if it has them, then one or two sentences: what it is and who it's for |
| `**Live:** <url>` | if it's deployed or published | A line under the summary, not a heading. Site, store page, or package |
| `## Status` | if it's not finished and stable | One or two sentences on the current stage. Leave the details to BACKLOG.md and CHANGELOG.md |
| *Project's own sections* | whatever suits it | Features, gameplay, rules, roles, inputs, pricing, and so on, with any headings |
| `## Tech stack` | always, if there's code | See below |
| `## Develop locally` | always, if there's code | See below |
| `## Project structure` | if the layout isn't obvious | Short tree or table of the main folders, one line each |
| `## Deployment` | if it's deployed | What triggers a deploy, where it goes, and how previews work |
| `## Documentation` | if there are other docs | Links with one line each: CONTRIBUTING.md, BACKLOG.md, CHANGELOG.md, `docs/` |
| `## License` | if there's a license file | One line linking to it |

Project sections normally go before Tech stack, but one that builds on a shared section can sit next to it (such as Testing after Develop locally).

### Tech stack

One row for each part someone would need to know about or sign in to: framework, language, styling, database, sign-in, hosting, CI, analytics, email, payments, and outside APIs. Skip minor libraries.

```markdown
| Part | Built with | Manage |
| --- | --- | --- |
| Frontend | [React](https://react.dev) 19, Vite, TypeScript | — |
| Database and sign-in | [Supabase](https://supabase.com/docs) | [Dashboard](https://supabase.com/dashboard) |
| Hosting | [Netlify](https://docs.netlify.com) | [Dashboard](https://app.netlify.com) |
| CI | GitHub Actions | [Runs](https://github.com/owner/repo/actions) |
```

**Manage** links to where that service is run: its dashboard, console, or admin page. Use `—` for anything without one. If nothing has one, drop the column.

- Find services in manifests, lockfiles, host config (`netlify.toml`, `wrangler.jsonc`, `vercel.json`, `supabase/`), `.github/workflows/`, `.env.example`, analytics tags, and existing docs. Read variable names only, never values, and don't open real `.env` files.
- Link straight to the project's own page when the repo or the user gives its name or ID. Otherwise link to the service's main dashboard. Never guess a project name or ID.
- Common starting points: Netlify `https://app.netlify.com`, Supabase `https://supabase.com/dashboard`, Cloudflare `https://dash.cloudflare.com`, Azure `https://portal.azure.com`, Vercel `https://vercel.com`, Google Cloud `https://console.cloud.google.com`, Google Analytics `https://analytics.google.com`, Google Play `https://play.google.com/console`, Unity `https://cloud.unity.com`, Stripe `https://dashboard.stripe.com`.
- Never write keys, tokens, or links that sign someone in. Assume the README is public: leave account, tenant, and subscription IDs out of links unless the user asks for them.

### Develop locally

Everything needed to go from a fresh clone to a running project:

1. Prerequisites with versions, from the project's own pins (`engines`, `.nvmrc`, `.tool-versions`, Unity's `ProjectVersion.txt`). See the Node check below if nothing pins Node.
2. Setup: install, and copying `.env.example` with where to get each value.
3. A code block of the everyday commands (run, test, build), each with a short comment, and the local address it opens.

**Node check:** a version written in README.md or CONTRIBUTING.md is not a pin and is often out of date. When nothing pins Node and there's a `package-lock.json`, always run this before writing a version, and give one that satisfies every line:

```sh
node -e "const p=require('./package-lock.json').packages,r=p[''];for(const n in {...r.dependencies,...r.devDependencies}){const e=p['node_modules/'+n];if(e&&e.engines&&e.engines.node)console.log(n,e.engines.node)}"
```

If another doc gives a version that's too old, mention it in the summary.

Take commands from the manifest or scripts, not from memory. If CONTRIBUTING.md has the full setup, still give the shortest working path here and link to it for the rest. For an app with an editor (Unity, for example), give the steps to open and run it instead.

## Updating an existing README

- **Keep the project's own sections:** their text, headings, order, and tone. Change a statement only when the repo shows it's out of date.
- **Fold matching sections into the shared headings** instead of adding a second one: Stack → Tech stack; Getting started, Quick start, Setup, or Development → Develop locally; Layout, Structure, or Repo layout → Project structure; Live URL or Live site → the Live line. Keep their details. A Quick start for people *using* the project (installing an app, adding an action) is not local development; leave it as its own section.
- **Check the facts:** versions, commands, paths, and links against the repo. Fix what's stale.
- **Update links** to any heading you rename, in the README and elsewhere in the repo.
- If the README is already right, say so and change nothing.

## Finish

Summarize what was added, moved, and corrected. Then list, in one message, anything only the user can fill in, such as which dashboards could link straight to the project. Don't commit; the user can review the diff.
