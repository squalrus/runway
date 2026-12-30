# Example: refresh-readme

## Invocation

```
/refresh-readme
/refresh-readme just the tech stack
```

Or ask in plain English: "update the README".

## Sample result

````markdown
# Trailhead

A trail finder for hikers with dogs, showing leash rules and shade for each route.

**Live:** https://trailhead.example

## Status

Early access. See [BACKLOG.md](./BACKLOG.md) for what's next.

## Leash rules

(the project's own section, kept as it was)

## Tech stack

| Part | Built with | Manage |
| --- | --- | --- |
| Frontend | [React](https://react.dev) 19, Vite, TypeScript | — |
| Database and sign-in | [Supabase](https://supabase.com/docs) | [Dashboard](https://supabase.com/dashboard) |
| Hosting | [Netlify](https://docs.netlify.com) | [Dashboard](https://app.netlify.com) |

## Develop locally

Needs Node 22 or newer.

```sh
npm install
cp .env.example .env.local   # values are in Supabase under Project Settings → API
npm run dev                  # http://localhost:5173
npm test
npm run build                # output in dist/
```

## Deployment

Merging to `main` deploys to Netlify. Each pull request gets a preview.

## Documentation

- [CONTRIBUTING.md](./CONTRIBUTING.md): branches, releases, and full setup
- [BACKLOG.md](./BACKLOG.md): proposed work
- [CHANGELOG.md](./CHANGELOG.md): what's shipped
````

**Claude reports:** "Added Tech stack and Deployment, renamed Getting started to Develop locally, and corrected the Node version from 18 to 22. Leash rules is unchanged. If you send me the Supabase and Netlify project names, I can link straight to them."
