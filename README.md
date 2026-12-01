# ethanadams.dev

My personal site. It has my resume and links out to the things I've built, each
in its own repo and running on its own subdomain.

Live at https://ethanadams.dev

## Why I built it this way

I wanted one front door for my side projects. Each project used to live in here
too. I split them out so each one has its own repo, its own deploys and its own
subdomain, and this site just points at them. If one of them breaks, nothing else
does.

The one live piece is a status panel that shows how the shared server is doing
and whether each project is up. It's fetched from your browser, so the site
itself stays static with no backend.

## Projects

- [Draw](https://draw.ethanadams.dev) ([code](https://github.com/ethan-adams/draw-together)), a real-time multiplayer whiteboard that scales across servers.
- [Mandarin Practice](https://mandarin.ethanadams.dev) ([code](https://github.com/ethan-adams/mandarin-practice)), speaking practice with tone feedback I measured before shipping.
- [Homesteader](https://homesteader.ethanadams.dev) ([code](https://github.com/ethan-adams/homesteader)), a map that ranks every US county by what you care about.
- [Kraken Station](https://kraken.ethanadams.dev) ([code](https://github.com/ethan-adams/kraken-station)), a browser exploration game set under the ice on Titan.

## How it works

It's a static Svelte 5 and Vite site. The project list is in
`src/lib/data/projects.ts`.

The status panel (`src/lib/StatusPanel.svelte`) polls every 60 seconds. CPU and
network history for the shared server come from a small Cloudflare Worker, which
makes the signed AWS call so no credentials ever reach the browser. The panel also
pings each project's public `/health` endpoint. If something's down, the panel
says so and the rest of the page doesn't care.

Colors, type, spacing and depth come from
[ea-design](https://github.com/ethan-adams/ea-design), my shared design tokens, so
every project looks like it's from the same family.

The site sends strict security headers (a content security policy, no framing,
no sniffing) from `vercel.json`.

## Develop

You need Node 22 or newer.

```bash
npm ci
npm run dev        # http://localhost:5173
npm run verify     # svelte-check, tests, then a production build
```

CI runs `npm run verify` on every push, plus gitleaks and CodeQL. Vercel deploys
`master` to production.
