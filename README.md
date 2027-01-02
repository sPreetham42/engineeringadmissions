# engineeringadmissions

[![CI](https://github.com/sPreetham42/engineeringadmissions/actions/workflows/ci.yml/badge.svg)](https://github.com/sPreetham42/engineeringadmissions/actions/workflows/ci.yml)

College admission guidance in India, led by an established professor and head of department.

**[View the site](https://engineeringadmissions.vercel.app)** (pre-launch, hidden from search engines)

![The landing page: "Less noise. More direction. A path that fits." beside the Decision Atlas](docs/screenshot.png)

## Stack

[Astro](https://astro.build) static site, plain CSS, [GSAP](https://gsap.com) motion, TypeScript. Tested with Vitest, Playwright, axe and Lighthouse.

## Getting started

Needs Node 22.22+ and Google Chrome (used by the browser tests).

```bash
npm install
npm run dev      # http://localhost:4321
```

| Command | What it does |
|---|---|
| `npm run build` | Builds the site into `dist/` |
| `npm test` | Unit tests |
| `npm run test:e2e` | Browser and accessibility tests, run against the build |
| `npm run ci` | Every check, in the order GitHub runs them |

## Documentation

- [Product requirements](docs/PRD.md): scope, decisions and launch gates
- [Design and motion rules](MOTION.md): read before changing anything visual
- [Reference](docs/REFERENCE.md): college data format and enquiry setup

## Licence

All rights reserved. No licence is granted to reuse the code, content or design.
