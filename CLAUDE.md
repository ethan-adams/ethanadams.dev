# ethanadams.dev: working contract

The portfolio hub: a small static Svelte + Vite site that links out to the tool
subdomains (Draw, Mandarin Practice, Homesteader, Kraken Station). Each tool lives
in its own repo; nothing about a tool's internals belongs here. The site only
signposts.

## Rules

- **Static only.** No backends, no serverless functions, no databases here. If a
  feature needs a live process, it belongs on a tool's own subdomain, not the hub.
  The status panel follows this rule: the browser fetches public endpoints directly.
- **Design tokens are shared.** Color, type, space, and depth come from the
  `ea-design` package (`import "ea-design/tokens.css"`). Restyle by bumping that
  dependency, not by forking token values into this repo.
- **Public tools only.** Only the projects already in `src/lib/data/projects.ts`
  appear on this site. Never add a private or access-gated tool to navigation,
  cards, copy, links, or this file unless Ethan explicitly says to.
- **The resume PDF is a deliberate publish.** `public/resume.pdf` is world-downloadable
  and carries personal contact details. Only change it with Ethan's explicit say-so.
- **Push only `master`.** This repo is public. Local clones may hold old branches
  from before the history reset; never push them.

## Deploy

Production deploys from `master` through Vercel's GitHub integration. CI
(`.github/workflows/ci.yml`) runs `npm run verify` (svelte-check + build) on push
and PR. Verify locally before pushing:

```bash
npm run verify
```
