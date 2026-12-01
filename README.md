# alexandrechamoun.netlify.app

My portfolio. Astro, one WebGL shader, self-hosted type, a strict Content-Security-Policy, no tracking.

## Run it

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # outputs dist/ and writes dist/_headers with the CSP
```

## Where things live

| What | File |
|---|---|
| All text (projects, history, credentials, contact) | `src/data/site.ts` |
| Colours, type, spacing (day and night) | `src/styles/global.css` |
| Chapters | `src/components/*.astro` |
| Project diagrams | `src/components/Diagram.astro` |
| Scroll line, scrubber, theme, reveals | `src/scripts/main.ts` |
| Hero shader | `src/scripts/groove.ts` |
| Turntable and synthesized audio | `src/scripts/turntable.ts`, `src/scripts/audio.ts` |
| Activity bar (browser side) | `src/scripts/github.ts` |
| Activity count across public + private repos | `netlify/functions/activity.mjs` (needs `GITHUB_TOKEN` in Netlify) |
| Security headers | `scripts/csp-headers.mjs` (runs after build) |

## Easter egg

Drag either record to scratch it. Type `drop` anywhere to start the beat.

## Deploy

Netlify builds from `main` using `netlify.toml` (`npm run build`, publish `dist`).
