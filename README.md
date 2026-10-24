# [CONSULTANCY NAME] website

Educator-led admission guidance in India. Static Astro site with a Decision Atlas design.
The spec is [docs/PRD.md](docs/PRD.md); design and motion values come from [MOTION.md](MOTION.md) (read it first, see [CLAUDE.md](CLAUDE.md)).

## Run it

Needs Node 22.22+ and Google Chrome (the local tests use your installed Chrome).

```bash
npm install
npm run dev        # http://localhost:4321
```

## Checks

| Command | Gate |
|---|---|
| `npm run check` | Astro and TypeScript |
| `npm run lint:content` | Banned claims (PRD §14.1, FR-TRUST-08). `-- --launch` also fails on placeholders and illustrative markers |
| `npm test` | Unit tests: freshness lookahead, content lint |
| `npm run build` | Static build into `dist/` |
| `npm run test:e2e` | Playwright journeys and axe (WCAG 2.2 AA), desktop and mobile. Reduced motion and no-JS included |
| `npm run lhci` | Lighthouse budgets on simulated mobile: performance ≥ 0.9, LCP ≤ 2.5 s, TBT ≤ 200 ms, CLS ≤ 0.05, JS ≤ 50 KB, fonts ≤ 120 KB |
| `npm run ci` | All of the above, in order. CI runs the same, plus Firefox and WebKit |

## Layout

```
src/
  layouts/Layout.astro      head, motion bootstrap, header, footer
  components/               Header, Footer, Fact (auto-withheld volatile values), Stamp, GuidanceNote
  pages/                    index, colleges/sample-engineering-college (illustrative), 404
  styles/                   tokens.css (from MOTION.md), fallbacks.css (generated), global.css
  scripts/                  motion.js (runtime), atlas.js (homepage), analytics.js (stub, no network)
  lib/freshness.ts          48-hour build-time lookahead (PRD §10.4)
scripts/                    lint-content.mjs, gen-font-fallbacks.mjs
tests/unit, tests/e2e
prototype/, design/         approved Phase 1 prototype and motion study (reference only, not built)
```

## Deploy (not yet connected)

Cloudflare Pages with Git integration: build command `npm run build`, output `dist`, Node 22.
Every pull request gets a preview URL. Pages are `noindex` until the launch gates pass (PRD §19.3).
