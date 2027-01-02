# Reference

Detail behind the [README](../README.md). The college pages and the enquiry form are off the site while it is rebuilt (PRD OD-09); their data, validation and endpoint are kept for when they return.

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

## Enquiry pipeline (PRD §15.5)

`functions/api/enquire.ts` is a Cloudflare Pages Function. It does not run on the current Vercel deployment.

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
