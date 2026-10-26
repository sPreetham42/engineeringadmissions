# Edukraft: functional and IA review

Reviewed 26 Oct 2026 with the `reverse-engineer-anything` skill. The REA MCP server failed to connect in this session, so the REA CLI (`rea-agents@6.7.0 capture-browser-scenario`, Playwright, headless Chrome) was used instead; its output is REA Evidence. Functionality and information architecture only: no copy, assets, code or layouts were taken.

| Capture | Evidence ID |
|---|---|
| Homepage, navigation, footer | `ev_9bb6d8ac0ce4fcd8392977fba65fdc7ff57809f5f4d393b0a37b84d4e67ce652` |
| Engineering listing + Engineering menu | `ev_bb8473d33b095aa62ee6ccf2027acb0bf439e5f817936b8b967289a3ac7ff51f` |
| Listing search and type filter | `ev_d858011b1da79870f5fc3241dc2b2f5d118986623f0f7275e6c0c97645966cc9` |
| College detail (RVCE) | `ev_ee73c75e3c3c77b569e5ca43093ccf4e08c34d5644d727f544721fff51e1654e` |
| Enquiry dialog from a college page | `ev_c7107c5698fa911b52bd14d4c054c17ad1f36f50660f7acbe7cca80861022de5` |
| Engineering fees page | `ev_8fa3c433db85ca925507cbc8e2e382d3b388c0d93c7dbd97d1e375ab28730cbf` |

## Observed

**Hierarchy.** Home → stream menus (Medical, Engineering) → admission guides (`/admissions/engineering`, `/admissions/mbbs`, quota pages), college listings (`/engineering-colleges`, `/medical-colleges`), a fees explainer (`/admissions/engineering-fees-karnataka`), a map, counselling-round alerts, and a document checklist. Colleges live at `/engineering-colleges/<slug>`. Breadcrumbs on listing and detail pages. Scope is Karnataka only.

**Discovery.** The listing has two layers: a curated list of 60 "in detail" colleges ordered by NIRF band, then a table of all 242 Karnataka colleges (College · Type · Admission routes · KEA/COMEDK codes). One search box and a type filter (National institute, Government, Aided, University, Private) as pressed-state buttons with counts. All rows render at once; no pagination, no sort control, no city or branch filter.

**Filter behaviour.** Client-side only. "Mysuru" → 14 rows; plus "Government" → 2; nonsense → "No college matches that search." The URL never changes, so filtered views can't be shared or bookmarked. Type counts stay fixed while searching.

**Detail page fields.** Name, city, "checked" date; type, university/affiliation, autonomy, established year, intake, admission routes, official website (genuine domain); fees for the current year by seat route (KCET government seat vs COMEDK seat), with the notification named and a note that hostel, mess and exam charges are extra; how admission works per route; last year's closing ranks per branch with the source PDF; UG and PG programme lists (names only, no duration or degree per branch); accreditation and NIRF band labelled "as stated by" the source; three nearby colleges; FAQ; a dated source list; enquiry CTA.

**Fees.** The fees page shows that a Karnataka engineering fee depends on the seat route (KCET government seat, KCET seat in a private college, COMEDK, management, NRI, JoSAA), the fee type KEA assigns the college, and the student's category and family income. Figures are labelled indicative and cite KEA's provisional fee structure and COMEDK's notification.

**Enquiry.** Every page links to `#book`, which opens a dialog titled with the current college ("Check your chances at RVCE"): student name, WhatsApp number, rank, course, branch (defaulted to CSE), who is filling it in (parent, student 18+, student under 18), consent checkbox. Not submitted during review.

## Worth adapting
- Detail pages built around routes: what a seat costs depends on how you get it.
- Fees by seat route, with the year, the issuing authority and "extra charges not included" stated.
- A dated source list on every college, with an official-website link.
- Enquiry that carries the college in from the page you were on, plus the "who is filling this in" question (already in our form for minors).
- Pressed-state type filter with counts and a plain empty state.

## Improve on
- Shareable URLs: put search, filters and sort in the query string.
- Filters for state, city, branch and type, with counts that follow the other filters.
- A sort control (name, location, fee).
- Per-programme records (degree, duration) instead of a flat list of branch names.
- Fee records that say exactly what they cover (tuition only vs tuition plus university fee), annual vs total, and "not published" when unknown, instead of mixing guidance into a sentence.
- Not limited to one state; streams kept separate so medical rules never leak into engineering pages.
- No salary or ranking figures we can't source, no "callback within 30 minutes" promises.

## Unknowns
- How the enquiry is submitted and where it goes (not exercised).
- Whether all 242 table rows have pages, or only the 60.
- The map page, medical listing and counselling-alert pages were not captured.
