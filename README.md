# engineeringadmissions website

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
| `npm test` | Unit tests: catalogue validation and fee display, directory search/filters, enquiry rules and endpoint, freshness lookahead, content lint |
| `npm run build` | Static build into `dist/` |
| `npm run test:e2e` | Playwright journeys and axe (WCAG 2.2 AA), desktop and mobile. Reduced motion and no-JS included |
| `npm run lhci` | Lighthouse budgets on simulated mobile: performance ≥ 0.9, LCP ≤ 2.5 s, TBT ≤ 200 ms, CLS ≤ 0.05, JS ≤ 80 KB on Home and ≤ 60 KB elsewhere (OD-08), fonts ≤ 120 KB |
| `npm run ci` | All of the above, in order. CI runs the same, plus Firefox and WebKit |

## Layout

```
src/
  layouts/Layout.astro      head, motion bootstrap, header, footer
  components/               Header, Footer, Fact (auto-withheld volatile values), Stamp, GuidanceNote
  pages/                    index, hubs, colleges/ (directory), colleges/[state]/[slug] (one record per college), enquire/, 404
  data/                     the college catalogue: sources, colleges, programmes, fees (JSON)
  styles/                   tokens.css (from MOTION.md), fallbacks.css (generated), global.css
  scripts/                  motion.js (runtime), atlas.js and method.js (homepage), discover.js (directory), enquiry-form.js, analytics.js (stub)
  lib/catalogue.ts          catalogue schema, validation and queries (PRD §10)
  lib/discover.ts           directory search, filters, sort and URL state
  lib/freshness.ts          48-hour build-time lookahead (PRD §10.4)
scripts/                    lint-content.mjs, gen-font-fallbacks.mjs
tests/unit, tests/e2e
prototype/, design/         approved Phase 1 prototype and motion study (reference only, not built)
```

## The college catalogue

Every college page, the directory, its filters, related colleges and the enquiry form read the same four files in `src/data/`. Pages never hold college facts of their own.

| File | One record is | Key fields |
|---|---|---|
| `sources.json` | a document we checked | `id`, `publisher`, `title`, `url` (https), `issuedOn`, `accessedOn` |
| `colleges.json` | an institution | `slug`, `name`, `state`, `city`, `website`, `type`, `routes`, optional `affiliation`, `nirf`, `accreditation`, `codes`, `eligibility`, `notes`; `sourceIds`, `verifiedOn` |
| `programmes.json` | a programme at a college | `college`, `slug`, `name`, `branch` (filter group), `degree`, optional `durationYears`, `sourceId` |
| `fees.json` | one published figure | `college`, optional `programmes`, `route`, `candidate`, `academicYear`, `basis` (per-year, per-semester, first-year, first-semester, one-time), `amount` or `schedule`, `covers` (tuition, tuition-and-fees, fees-only, hostel, unspecified), `status` (official, provisional, estimate), `sourceId`, `verifiedOn`, `validUntil` |

To add a college: add its sources first, then the college, its programmes and any fees, each pointing at a source you read. `npm test` and `npm run build` validate every record (types, https URLs, duplicates, cross-references, fee ranges, schedule length against duration) and fail with a list of problems. Leave a fact out rather than guess: a route with no fee record shows "Contact the college to confirm", and a programme without `durationYears` shows "Not stated in the source". Fees disappear automatically 48 hours before `validUntil`, so set it to the end of the academic year the figure covers.

Enquiry links from college pages carry `?college=<slug>&course=<programme-slug>`; the form shows the matching label and stores `college/course` as the lead's context.

## Deploy (not yet connected)

Cloudflare Pages with Git integration: build command `npm run build`, output `dist`, Node 22.
Every pull request gets a preview URL. Pages are `noindex` until the launch gates pass (PRD §19.3).
`functions/api/enquire.ts` deploys automatically as a Pages Function.

### Enquiry pipeline (PRD §15.5)

Set these in Cloudflare Pages → Settings → Environment variables (secrets marked *):

| Variable | Purpose |
|---|---|
| `PUBLIC_TURNSTILE_SITE_KEY` | Turnstile site key (build-time). Defaults to Cloudflare's always-pass test key |
| `TURNSTILE_SECRET_KEY` * | Turnstile secret |
| `LEAD_WEBHOOK_URL` / `LEAD_WEBHOOK_SECRET` * | Primary channel: the Google Sheet web app from `ops/apps-script/lead-store.gs` (setup steps at the top of that file) |
| `RESEND_API_KEY` *, `NOTIFY_TO`, `NOTIFY_FROM` | Secondary channel: email notification via Resend |
| `SYNTHETIC_TOKEN` * | Lets the daily synthetic test (`.github/workflows/synthetic-enquiry.yml`) skip Turnstile. Also set it, with `SITE_URL`, as GitHub secrets |

Optional: a Cloudflare rate-limiting binding named `ENQUIRY_LIMITER` (≤ 5 per IP per hour).
Health check for uptime monitoring: `GET /api/enquire?health=1` (configuration only).

Contact details, response time and grievance contact live in `src/lib/site.ts`. While they are `null`,
the site shows a "pending" notice instead of inventing a value.
