# ethanadams.dev

My personal site. It links to my resume and to a few small products, each in its
own repo and live on its own subdomain.

Live: https://ethanadams.dev

## Projects

- **[Draw](https://draw.ethanadams.dev)** ([code](https://github.com/ethan-adams/draw-together)): a real-time collaborative diagram canvas.
- **[Mandarin Practice](https://mandarin.ethanadams.dev)** ([code](https://github.com/ethan-adams/mandarin-practice)): spaced-repetition study with spoken pronunciation feedback.
- **[Homesteader](https://homesteader.ethanadams.dev)** ([code](https://github.com/ethan-adams/homesteader)): an interactive map that ranks US counties by what you care about.
- **[Kraken Station](https://kraken.ethanadams.dev)** ([code](https://github.com/ethan-adams/kraken-station)): a browser exploration game set beneath the ice of Titan.

## How it works

A static Svelte 5 and Vite site with no backend. The project list lives in
`src/lib/data/projects.ts`.

The live status panel (`src/lib/StatusPanel.svelte`) polls from the browser every
60 seconds. It reads CPU and network history for the shared backend box from a
small metrics Worker, and pings each tool's public `/health` endpoint directly.
If a source is down, the panel says so and the rest of the page is unaffected.

Shared color, type, space, and depth tokens come from
[`ea-design`](https://github.com/ethan-adams/ea-design), so every project looks
like part of the same family.

## Develop

Needs Node 22 or newer.

```bash
npm ci
npm run dev        # http://localhost:5173
npm run verify     # svelte-check, then a production build
```

CI runs `npm run verify` on every push and pull request. Vercel deploys `master`
to production.
