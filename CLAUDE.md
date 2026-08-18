# ethanadams.dev — working contract

The portfolio hub: a small static Svelte + Vite site that links out to the tool
subdomains (Draw, Mandarin Practice, Homesteader, Kraken Station). Each tool lives
in its own repo; nothing about a tool's internals belongs here. The site only
signposts.

## Rules

- **Static only.** No backends, no serverless functions, no databases here. If a
  feature needs a live process, it belongs on a tool's own subdomain, not the hub.
- **Design tokens are shared.** Color, type, space, and depth come from the
  `ea-design` package (`import "ea-design/tokens.css"`). Restyle by bumping that
  dependency, not by forking token values into this repo.
- **Only listed projects appear here.** Navigation, cards, copy and links come from
  `src/lib/projects.ts` and nothing else.
- **The resume PDF is a deliberate publish.** `public/resume.pdf` is world-downloadable
  and carries personal contact details. Only change it with Ethan's explicit say-so.

## Deploy

Production deploys from `master` through Vercel's GitHub integration. CI (`.github/
workflows/ci.yml`) runs `npm run verify` (svelte-check + build) on push and PR.
Verify locally before pushing:

```bash
npm run verify
```
