# ethanadams.dev

The front page for a small family of web products. Each tool is its own repo and
runs live on its own subdomain; this site is the signpost that links out to them.

## Projects

- **[Draw](https://draw.ethanadams.dev)** — a real-time collaborative diagram canvas.
- **[Mandarin Practice](https://mandarin.ethanadams.dev)** — spaced-repetition study with spoken pronunciation feedback.
- **[Homesteader](https://homesteader.ethanadams.dev)** — an interactive map for comparing US counties.
- **[Kraken Station](https://kraken.ethanadams.dev)** — a browser exploration game set beneath the ice of Titan.

## Stack

A static Svelte + Vite site. Shared color, type, space, and depth tokens come from
[`ea-design`](https://github.com/ethan-adams/ea-design) so the whole family stays
visually consistent.

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run verify   # svelte-check + production build
```

Deploys run from `master` through Vercel's GitHub integration.
