# PRD — Educator-led Admission Consultancy Website

| | |
|---|---|
| **Status** | DRAFT v0.3.7. Phase 1 complete; Phase 2 foundation built, awaiting repository hosting and deploy connection. Adds the owner's Decision Atlas motion-first direction to v0.2, and goes back to the owner for review. Only items marked **[OWNER DECISION]** are approved. No implementation has started. |
| **Date** | 23 Oct 2026 |
| **Working name** | `[CONSULTANCY NAME]` is a placeholder the owner has confirmed (OD-01). Naming does not block design exploration or the Phase 1 prototype. The final name, legal entity, domain and trademark clearance must be settled before launch (LG-01). |
| **Founder** | Dr. Lohith J.J. (verified facts in §3.1) |
| **Owner / approver** | Project owner |
| **Author** | Claude (product architecture and creative direction) |

### How to read this document

Each decision-type item carries one of four status tags. All decisions are collected in the register in §19.2.

| Tag | Meaning |
|---|---|
| **[OWNER DECISION]** | Confirmed by the owner, with an ID `OD-xx`. |
| **[REC]** | My recommendation, ID `D-xx` where it needs approval. The owner can override it. |
| **[ASSUMPTION]** | A provisional assumption made so work can continue, ID `A-xx`. The owner needs to confirm or correct it. |
| **[UNRESOLVED]** | Needs an owner decision. The PRD assumes neither answer (IDs `BM-01`, `Q-xx`). |

Supporting tags:

| Tag | Meaning |
|---|---|
| **[REQ]** | A requirement for launch or the stated phase. Each one has an ID such as `FR-ENQ-01` and a priority. |
| **[VERIFIED]** | Checked against a named source on 23 Oct 2026. |
| **LG-xx** | A launch gate. The public site, or the service named in the gate, can't launch until it passes (§19.3). |
| `[PLACEHOLDER]` | Copy or data that has to be supplied or confirmed before it can be published. |

Priorities: **P0** means essential for launch. **P1** means important, in the first release after launch. **P2** means later.

### Revision history

| Version | Date | Summary |
|---|---|---|
| v0.1 | 23 Oct 2026 | Initial draft for owner review. |
| v0.3.7 | 26 Oct 2026 | **Phase 4 started: the college catalogue.** 15 engineering colleges (9 in Karnataka, 6 elsewhere), 174 programmes and 52 fee records, every fact read on an official source (college sites and fee notices, KEA, COMEDK, JoSAA, NIRF) and cited with its date. Records are JSON in `src/data/` (§10.5 said YAML; JSON needs no parser), validated at build and in tests. Routes: `/colleges/` (search, state, city, branch, type and route filters with live counts, sort, shareable URLs, M-22 Flip) and `/colleges/[state]/[slug]/` (§12.2). Fees are per seat route, year and basis, labelled for what they cover; routes without a verified figure say "Contact the college to confirm". The illustrative sample record is retired with a 301 to `/colleges/`. Enquiries carry `college/course` context. Functional review of edukraft.in in `docs/research/` (techniques only). **Q-07:** this initial set was chosen and researched by Claude for coverage; the owner still needs to confirm the launch set. |
| v0.3.6 | 24 Oct 2026 | **GSAP adopted** [OWNER DECISION OD-08] after a reverse-engineered inventory of gsap.com's motion (techniques only; nothing copied). GSAP core, ScrollTrigger, SplitText, DrawSVG and Flip drive all motion, using only the MOTION.md curves and timings. One exception to "never hijack scrolling": §03 The method pins and travels sideways on desktop ≥ 1240 px (M-28). JS budgets re-baselined: Home ≤ 80 KB, other pages ≤ 60 KB gzipped. MOTION.md gains the scrub trail (300 ms), the reveal trigger (80% of the viewport), line-only text splitting and the pinned journey. Phase 3 verified (e2e and Lighthouse green) and committed. |
| v0.3.5 | 24 Oct 2026 | **Phase 3 core pages and enquiry built** (branch `phase-3/core-pages`): engineering and medical hubs (medical limited to M1), About, Services, FAQ, Contact, draft legal shells (privacy, terms, disclaimer, cookies), header mega-panels, mobile action bar, focused enquiry flow. Enquiry pipeline per §15.5: shared validation (browser and server), Turnstile with the FR-ENQ-11 fallbacks, Pages Function with primary lead store and secondary email, retries, idempotency, synthetic-test bypass, Apps Script lead store with hourly digest and daily synthetic check. Copy bound to BM-01, Q-02, Q-03, Q-05, Q-10, Q-11 and Q-16 shows as visible placeholders. Not connected yet: Turnstile, Resend, the Google Sheet and Cloudflare, so the pipeline is tested with stubs and mocks only. |
| v0.3.4 | 24 Oct 2026 | **Phase 2 foundation built** (branch `phase-2/foundation`, not merged): Astro 7 static site, layered CSS from MOTION.md tokens, self-hosted fonts with metric-matched fallbacks, primitives (`Fact` with build-time withholding, `Stamp`, `GuidanceNote`), analytics stub, content lint, unit, e2e + axe and Lighthouse gates, CI workflow. All gates pass locally. **D-07 gate outcome:** native motion measured about 7 KB JS and 0 ms TBT, so GSAP is not adopted. Pending for the Phase 2 exit: a GitHub remote so CI runs there, and the Cloudflare Pages connection for preview URLs. |
| v0.3.3 | 23 Oct 2026 | **Phase 1 complete** [OWNER DECISION OD-07]. brand.md, MOTION.md and the CLAUDE.md read-first rule are saved. The coded prototype (`prototype/`: Decision Atlas homepage plus an illustrative college detail page) is approved. |
| v0.3.2 | 23 Oct 2026 | Recorded **OD-06** (core audience: families seeking management-quota seats) from the brand-intake interview. Updated BM-01c, the personas and the medical-scope effect. brand.md written, MOTION.md drafted from the reference frames in `examples/`. |
| v0.3.1 | 23 Oct 2026 | Recorded owner decisions **OD-03** (Decision Atlas direction approved), **OD-04** (stamp text "FEWER UNKNOWNS") and **OD-05** (email optional on the enquiry form). Removed D-02, D-19 and Q-17 from the open lists. |
| v0.3 | 23 Oct 2026 | Merged the owner-supplied **Decision Atlas** motion-first spec. Rewrote §11 (creative direction), §12 (blueprint) and §13 (motion system). §11.0 lists every conflict with v0.2 and how it was resolved. Visual direction changed from Margin & Ledger to Decision Atlas (D-02 revised). Fact/Guidance carried over as the information-status grammar (§11.8). Animation is now native-first, with GSAP only if the re-evaluation gate is met (D-07 revised). Added a pause control for idle motion (D-18). Prototype-tool requirements made conditional (D-17). Added Q-17 (is email required?). Replaced the "No guesswork" stamp, which echoes the reference site's copy. Prototype scope updated to the three signature interactions (D-15). Added a dependency-free motion study at `design/decision-atlas-motion-study.html`. |
| v0.2 | 23 Oct 2026 | Recorded owner decisions **OD-01**: the placeholder brand doesn't block design, and the name, entity, domain and trademark become pre-launch gate LG-01. And **OD-02**: both engineering and medical pathways launch, with an honestly defined medical scope. Added **BM-01**, an unresolved business-model and service-matrix decision (§2.4). Every independence, no-affiliation and no-commission statement is now conditional on BM-01. Split medical into **M1** (official-source process information, offered at launch) and **M2** (personalised advice, behind gate **LG-03**) (§2.5). Rebuilt freshness around build-time enforcement with a 48-hour lookahead and daily rebuilds, and gave it a measurable guarantee (§10.4). Defined the full no-JavaScript and Turnstile fallback flow (FR-ENQ-11, §15.5). Defined enquiry reliability: primary and secondary channels, retries, idempotency, alerting and reconciliation (§15.5). Separated launch lab budgets from field Core Web Vitals (§16). Added a DPDP Act 2023 / DPDP Rules 2025 legal-review checklist, including minors (§19.5). Updated the GSAP licence reference. Narrowed the prototype scope (§18). Added launch gates (§19.3). Restructured the decisions register (§19.2) and the review checklist (§20). |

---

## 1. Executive summary

We are building a marketing website for a consultancy that helps students and parents choose and apply to engineering, medical and other programmes across India. Its main job is to turn the right visitors into **qualified enquiries and booked consultations**.

**The differentiator** is the founder. Dr. Lohith J.J. is a serving Professor and Head of Department with more than 20 years in higher education, a Ph.D. from NIT Tiruchirappalli, and experience chairing a Board of Studies [VERIFIED, §3.1]. Most admission consultancies sell access and urgency. This one can sell **judgment**: an academic insider's way of evaluating a college, a programme and a student's fit. The positioning line we propose is *"Choose a college the way an educator would."*

**What the site is not.** It is not a college directory competing with Shiksha or Collegedunia, and it is not a portfolio for the founder. It **never promises or guarantees a seat, rank, allotment or outcome**. College and course pages exist to support decisions and to bring in search traffic. Each one ends in an enquiry, and every fact on them carries a source and a last-verified date.

**What the business actually offers is not yet confirmed (BM-01, §2.4) [UNRESOLVED].** The original brief talks about helping students obtain admission opportunities and seats. Whether that includes official counselling-process assistance, management or NRI quota support, introductions to institutions, or payments from colleges has not been decided. The site will describe whatever the owner confirms, accurately. It makes no claims of independence, non-affiliation or "no commissions" until BM-01 confirms they are true.

**The creative direction** is the **"Decision Atlas"** (v0.3, from the owner's motion-first spec). The education journey is drawn as a map. The visitor is the core, and real admission entities (exams, counselling authorities, institutions, branches) are typed nodes. Routes are lines: dashed when a route is only possible, solid when the step comes from an official source. The outer ring is the counselling season. The base is a midnight-ink "map room" with paper bands and Space Grotesk, Manrope and DM Mono type. Four signal colours carry an **information-status grammar**: blue ◆ for official facts, yellow ▲ for verify, coral ● for decision points and mint → for next steps. Guidance ✎ is always signed by its author. So verified facts still look different from advice, and colour is never the only signal (§11.8).

**The recommended stack** is the simplest one that works. Astro produces a static site, with small interactive islands. Motion is native-first: CSS, IntersectionObserver, a single requestAnimationFrame loop, hand-rolled FLIP and SVG drawing. There is no animation library unless the re-evaluation gate in §13.5 is met. College and course data lives as typed content files in Git, checked by a schema at build time. One serverless function receives enquiries, with Cloudflare Turnstile for spam protection and email plus a spreadsheet or CRM for notification. There is no database, no login and no headless CMS at launch.

**MVP (P0):** Home, About, Services and Process, and **both** pathway hubs, Engineering and Medical [OWNER DECISION OD-02]. The medical hub launches with official-source process information (M1). Personalised medical recommendations (M2) stay switched off until a verified medical-admissions adviser passes gate LG-03. Also in the MVP: a curated college index with detail pages (a launch set of about 25–40 *verified* colleges), the enquiry and consultation flow, FAQ, and the legal pages. **Deferred:** online slot booking and payment, a blog at scale, location SEO pages, testimonials (until verified and consented), multilingual pages, and a CMS UI.

**The biggest open decisions:**
1. The business model and service matrix (BM-01), including any payments from colleges.
2. The founder's employer permission and conflict-of-interest policy (Q-02, R-01).
3. Who provides medical-admissions expertise (Q-06, LG-03).
4. The legal entity, final name, domain and trademark (LG-01). These don't block design.
5. Pricing (Q-03), and contact channels (Q-11).
6. Legal validation of DPDP obligations, including data from under-18 students (LG-05).

---

## 2. Problem statement and product vision

### 2.1 Problem

Families making admission decisions in India face:

1. **Too many options, and data they can't trust.** There are thousands of institutions, and they publish fees, intake and recognition information in inconsistent places. The aggregator sites mix sponsored listings with editorial content. *(Example: Careers360's own counsellor guide sits beside sponsored "Apply" listings. Observed 23 Oct 2026.)*
2. **Process complexity under time pressure.** There are many exams and counselling authorities: JEE Main/Advanced (JoSAA/CSAB), state CETs (KCET via KEA, and others), COMEDK, NEET-UG (MCC for AIQ and deemed universities, plus state authorities), and NEET-PG. Each one has its own rounds, deadlines and documents, and they change every cycle. [ASSUMPTION: which exams the consultancy actually supports is not confirmed — Q-05]
3. **A consultancy market built on low trust.** Many listings advertise "direct admission" and "management quota". They often make self-declared claims such as "government approved" that can't be checked, and their pages show stale dates (as seen in the IndiaMART listings, §6). Parents fear being misled or overcharged.
4. **No way to judge quality.** Families can see rankings and fees. They can't easily judge curriculum relevance, department strength, accreditation status (NBA/NAAC) or programme fit, which is exactly what an HOD evaluates professionally.

### 2.2 Vision

> **The most trusted first conversation a family has about higher education in India: honest about what is possible, rigorous about facts, and led by someone who has spent a career inside the system.**

### 2.3 Positioning statement [REC]

*For* students in Class 11–12 and their parents, plus graduates heading to postgraduate study, who are choosing between engineering, medical and other programmes in India,
*[CONSULTANCY NAME]* *is* an educator-led admission consultancy
*that* helps families understand their real options and make a confident, well-reasoned choice.
*Unlike* consultancies that sell urgency and "guaranteed seats", or directories that sell listings,
*we* evaluate colleges and programmes the way an academic does, cite every fact, say plainly how we are paid, and never promise what the official process can't.

**Guardrail [REQ]:** the trust-first wording must describe the real business model (§2.4). Words such as "independent", "unbiased", "no commissions", "not an agent" or "not affiliated" must not appear in any copy, metadata or structured data until BM-01 confirms they are true and the claims register records the evidence.

### 2.4 Business model and service definition: BM-01 [UNRESOLVED, P0, launch gate LG-02]

The owner's original description says the consultancy helps students obtain admission opportunities and seats across India. v0.1 left seat facilitation out of scope and assumed the consultancy takes no commissions from colleges. **Both readings are plausible, and this PRD does not choose between them.** The site's copy, disclosures, FAQ, data model and process section all depend on the answers below. The owner fills in every cell. Nothing here is assumed.

| Ref | Service or arrangement | Offered at launch? | Responsible person or role | Who pays: family, institution, both, or none | If offered, the site must say | The site must never say |
|---|---|---|---|---|---|---|
| BM-01a | Guidance and counselling (options, fit, shortlisting) | `[UNRESOLVED]` | `[UNRESOLVED]` | `[UNRESOLVED]` | Scope, format, who delivers it, and the fee basis | Any promised outcome |
| BM-01b | Application and **official counselling-process assistance**: registration, choice-filling support, document checks and deadline tracking for authorities such as JoSAA, KEA, COMEDK and MCC | `[UNRESOLVED]` | `[UNRESOLVED]` | `[UNRESOLVED]` | That the family makes and submits every choice, that the authority allots seats, and which authorities are covered | "We will get you allotted", "assured seat" |
| BM-01c | **Management or NRI quota route** support | **Yes: management-quota admission is the core offer** [OWNER DECISION OD-06]. NRI quota: `[UNRESOLVED]` | `[UNRESOLVED]` | `[UNRESOLVED]` | The route by its official name; eligibility according to the institution's published rules; that availability is decided by the institution; that fees are paid only to the institution's official account against an official receipt | "Direct admission", "seat booking", "confirmed seat", "donation", or any amount the institution hasn't published |
| BM-01d | **Referrals or introductions** to institutions | `[UNRESOLVED]` | `[UNRESOLVED]` | `[UNRESOLVED]` | What the introduction involves, and that families can always approach the institution directly | Anything implying an official partnership or representation |
| BM-01e | **Commission, referral fee or any other payment or benefit from a college** | `[UNRESOLVED]` | — | Institution | A clear disclosure on Services, About, the FAQ answer "How are you paid?", the enquiry confirmation, and every college page where a relationship exists (`commercialRelationship`, §10.2) | "Independent", "unbiased", "no commissions", "not affiliated" |
| BM-01f | Post-allotment support (reporting, documents, joining) | `[UNRESOLVED]` | `[UNRESOLVED]` | `[UNRESOLVED]` | Scope and who delivers it | — |
| BM-01g | **Who delivers each service:** the founder, employed counsellors, partners or sub-agents | `[UNRESOLVED]` | — | — | Names and roles on About and Services | Implying the founder personally delivers what others do |
| BM-01h | Whether the consultancy ever **handles money** on behalf of a family or an institution | `[UNRESOLVED]` | — | — | If yes, legal review and an explicit policy page are required. **[REC]: no.** Families pay institutions directly. | — |

**Rules that hold whatever the answers are [REQ]:**
1. **No guaranteed outcomes.** No promise of a seat, rank, allotment, fee or result anywhere (FR-TRUST-08).
2. **No misleading claims.** Every claim is in the claims register (FR-TRUST-03) and passes the banned-phrase check (§14.1).
3. **Disclosure follows the facts.** Once BM-01e is answered, the "How we're paid" statement (FR-TRUST-06) and the disclaimers (§14.6) use the matching approved variant. Until then, draft copy makes no claim either way.
4. **Responsibility is named.** Every offered service says who delivers it.
5. **Gate LG-02.** The public site can't launch until BM-01a–h are answered, the matching copy variants are approved, and the claims register covers them.

**Design consequence:** the services ledger (§12.1.7), the process sheets, the FAQ, "Our commitments" and the footer disclaimer each hold a slot bound to BM-01. The Phase 1 prototype uses neutral placeholder copy in these slots and shows no independence claim.

### 2.5 Medical admissions scope [OWNER DECISION OD-02; gate LG-03]

The owner has decided that **both pathway hubs launch at P0.** The medical hub is split into two tiers, so that it is honest about whose expertise stands behind what:

| Tier | Includes | Status at launch | Accountable for accuracy |
|---|---|---|---|
| **M1: official-source process information** | Exams (NEET-UG, NEET-PG); links to the official information bulletins for eligibility (we reference them but don't assess any individual's eligibility); counselling authorities (MCC for AIQ, deemed and central seats; state authorities such as KEA); round structure; dated deadlines from official notices; document checklists sourced from official lists; published quota rules | **Offered at launch** as website content and general, non-personalised answers to enquiries | The editor, who checks every item against its source. Each item renders as a `Fact` |
| **M1-P: procedural help** (only if BM-01b covers medical) | Helping a family follow the official steps: a registration walkthrough, checking documents against the official list, deadline reminders. **No advice on which choices to make** | Offered at launch **only if** BM-01b is confirmed for medical | The person named in BM-01g |
| **M2: personalised admission recommendations** | Shortlisting based on score or rank, choice-filling strategy, route and quota strategy (including management or NRI if BM-01c applies), college-specific recommendations, and medical `GuidanceNote`s | **Not offered until LG-03 passes** | A verified medical-admissions adviser |

**LG-03 passes when all of these are true:**
1. A named adviser (a person or an organisation) has been identified (Q-06).
2. Their relevant experience is evidenced and recorded in the claims register.
3. Their scope, accountability and fee arrangement are written down and consistent with BM-01.
4. The owner approves.
5. The adviser's name, role and basis of expertise are published on the medical hub and on About.

**Until LG-03 passes:**
- The founder is **not** presented as a source of specialist medical-admissions advice. His credentials appear on medical pages only as the consultancy's founder, alongside the scope note.
- Medical, dental and AYUSH college records carry Facts only. The build rejects medical `GuidanceNote`s that lack an approved adviser (FR-MED-03).
- Medical enquiries are accepted and tagged `scope: M1`. The form and the thank-you page state plainly what we can help with now.
- No medical case studies, outcome claims or testimonials appear.

The medical hub stays in the MVP whatever happens with Q-06. Only M2 waits for the gate.

**Effect of OD-06 on medical [REQ]:** management-quota *medical* seats (MBBS, BDS) involve route and quota strategy for an individual family, which is M2. Until LG-03 passes, the consultancy can explain how management-quota medical admission works, from official sources (M1). It can't advise a family on which medical seat to pursue. This makes Q-06, the medical adviser, a higher priority.

---

## 3. Verified facts, assumptions and unresolved questions

### 3.1 Founder: verified facts

Source: https://drlohithjj.in/ (fetched 23 Oct 2026). "Self-published" means the source is the founder's own website. Before launch, the facts used in marketing should also be cross-checked against at least one independent source, such as the institution's website, Google Scholar, ORCID or Vidwan (see FR-TRUST-03).

| Fact | Status | Notes |
|---|---|---|
| Name: Dr. Lohith J.J. | Verified (self-published) | |
| Professor & Head, Dept. of CSE (IoT & Cyber Security incl. Blockchain Technology), Nagarjuna College of Engineering & Technology (NCET), Bengaluru, May 2026–present | Verified (self-published) | Needs cross-check on the NCET website. |
| Professor & Head, Dept. of AI & ML, NCET, May 2024–May 2026 | Verified (self-published) | |
| Assistant Professor, CSE, B.M.S. College of Engineering, May 2011–May 2024 | Verified (self-published) | |
| Earlier: Senior Lecturer at Auden Technology & Management Academy (2009–11); Lecturer at A.P.S. College of Engineering (2007–09) and at Yellamma Dasappa Institute of Technology (2005–06) | Verified (self-published) | Jul 2006–Aug 2007 isn't listed. That doesn't matter for marketing. |
| "Over 20 years" of teaching and research | Verified (self-published) | The career starts in Aug 2005. "20+ years" is defensible. |
| Ph.D., NIT Tiruchirappalli, 2024 (blockchain smart-contract security) | Verified (self-published) | |
| M.Tech (Computer Network & Engineering), DSCE/VTU, 2009; B.E. (CSE), BNMIT/VTU, 2005 | Verified (self-published) | |
| Chairman, Board of Studies and Board of Examiners; Chairman, Institute Ethics Committee, NCET; Hostel Secretary, NCET | Verified (self-published) | These are strong signals of curriculum and governance expertise. |
| Guest faculty, BITS Pilani WILP (since 2011) and Manipal Global Education | Verified (self-published) | |
| Research co-guide and Doctoral Advisory Committee member, MAHE | Verified (self-published) | |
| Life member of CSI, ISTE and CRSI (L/0889); IEEE member | Verified (self-published) | |
| 13 listed publications (journals plus 6 IEEE conferences); 172 citations, h-index 8 | Verified (self-published) | **Discrepancy:** the page says "4 SCIE journals" but labels 5 entries as SCIE. Citation counts change over time. **Don't show live metrics on the consultancy site.** |
| Two patent applications, *published* (2026) | Verified (self-published) | These are publications, not grants. Never write "patented". |
| Awards: Excellence in Research Award (National Education Brilliance 2024); Best Resource Person Golden Award 2024 | Verified (self-published) | Low value to parents, so use sparingly. |
| Resource person at 60+ AICTE FDPs/workshops; 53 invited talks; sessions at NIT Trichy, Kurukshetra, Durgapur and Jamshedpur | Verified (self-published) | Useful as "trusted by institutions to teach teachers". |
| Textbook author: *Data Communications & Networking* (BCA IV Sem, Bangalore University, 2024) | Verified (self-published) | |
| Any admissions, counselling or consultancy activity | **Not stated anywhere** | The consultancy's track record is **unknown** and must not be implied. |

### 3.2 What we do NOT know (it must not appear on the site until it's verified)

- The consultancy's final name, legal entity, registration (GST/MSME), address and start date (LG-01). The placeholder is fine for design work (OD-01).
- **The services actually offered, who delivers each one, and how the consultancy is paid, including any commission, referral fee or other benefit from colleges (BM-01).**
- Packages, pricing and refund terms (Q-03), and the team beyond the founder (BM-01g).
- The number of students guided, outcomes, placement or admission rates, and testimonials. **We have none.**
- Any relationship with any college: partnership, referral fees or MoUs (BM-01d/e). This has major disclosure implications (R-02).
- Whether the founder's employment terms allow outside consultancy, and whether NCET's name may appear in marketing (Q-02, R-01).
- Who provides medical-admissions expertise for personalised advice. The founder's verified background is CSE, not medicine (Q-06, LG-03, R-04).
- Geographic and exam coverage: "across India" needs to be defined in operational terms (Q-05).
- Contact details to publish (Q-11).

### 3.3 Provisional assumptions (so that work can proceed)

| ID | Assumption | Impact if wrong |
|---|---|---|
| ~~A-01~~ | **Withdrawn in v0.2.** v0.1 assumed independence and no college commissions. That is now the unresolved decision BM-01e, and no independence claim is made until it's confirmed. | — |
| ~~A-02~~ | **Withdrawn in v0.2.** v0.1 assumed a service list. That is now BM-01a–h. | — |
| ~~A-03~~ | **Superseded by OD-02 and §2.5.** Both pathways launch, with medical limited to M1 (and M1-P if offered) until LG-03 passes. Other UG/PG programmes are handled by enquiry only [REC]. | — |
| A-04 | The base is Bengaluru, with guidance offered in person and online nationwide. | Local SEO and the contact page change. |
| A-05 | There is no licensed admissions database. All college data is curated by hand from official sources. | The data scope stays small at launch, which is deliberate. |
| A-06 | The primary contact channels are phone/WhatsApp plus a web form. | |
| A-07 | Content is in English at launch, with Kannada and Hindi as P2. | |
| A-08 | The repository is empty (§3.4). We are starting from scratch. | |

### 3.4 Repository audit

- The working folder is **empty**: no files, no `package.json`, no dependencies, no git repository and no documentation conventions. This PRD is the first file, at `docs/PRD.md` (the conventional location, since none exists yet).
- **Note:** this session's folder is a temporary workspace created by the app. If this is meant to become the project repository, it should be moved to a permanent folder before implementation starts.

### 3.5 Installed Claude Code skills: what was found and how each is used

I read the skill files (`~/.claude/skills/*` and the HyperFrames and Ponytail plugins). **Honest finding:** none of the installed skills is a *website UI engineering, accessibility or design-system* skill. Most are for **motion-graphics and video production**. They are still useful for this project, with caveats:

| Skill | What it actually does (from its SKILL.md) | How it informs this project |
|---|---|---|
| `brand-intake` | A short interview plus 3–5 reference frames produces `brand.md` and `MOTION.md` (colours, type, timing, easing, "never" rules), plus a CLAUDE.md rule to read them before animating. | **Phase 1, first step.** After this PRD is approved, run it to turn the "Decision Atlas" direction (§11) into the binding token file that every later skill, and the site code, reads. Its "ASK ME rather than guess" rule matches our no-fabrication stance. |
| `motion-effects` | 16 premium effect *recipes*, built as 8-s seekable HTML loops for export to MP4/GIF. | These aren't site components. **The recipes serve as choreography references**, translated into interactive UI (mapping in §13.6): *Tabs → panels* (route switch), *Search → results* (discovery), *Masked type* (headlines), *Flowing paths* (signal travel), *Perspective shift* (atlas depth), *Glass focus* (signal scanner). We also adopt its principles: "one object changing shape, not crossfades", "stagger by a beat", and "a ghost of the start state". |
| `hyperframes-animation` (and `-core`) | GSAP-centred motion rules, easing and stagger guidance, and transform-only performance rules, for deterministic video compositions. | In v0.1–v0.2 this was the basis for choosing GSAP. In v0.3 the owner's native-first rule takes precedence, and GSAP must pass a gate (§13.5). Its performance rules still apply: animate only `x/y/scale/rotation/opacity`, never `width/height/top/left`, and measure layout once rather than during a tween. Its video-only rules (single paused timeline, `seek`) don't apply to a live website. |
| `motion-brief-writer` | Writes a precise build brief for each motion piece. It never invents a figure and keeps real data apart from samples. | Used in Phase 1 to brief the T1 signature items for the prototype, and in Phase 5 for the rest (§13.3.1), before each one is built. It enforces "illustrative" labels on any sample number. |
| `animated-chart`, `milestone-reveal` | Looping animated data graphics for social posts. | **P2 marketing collateral only** (for example, an animated seat-matrix explainer for Instagram). Not used on the site. |
| `launch-video`, `brag`, `product-launch-video` | Launch videos built from a site or brief. | Launch-week promotion (P2), after the site exists. |
| `dataviz` (built-in) | Rules for chart form, colour and accessibility. | Applied to any comparison chart on college pages, such as fee bands or intake, to give accessible and consistent marks. |
| `create-github-issues`, `spec-driven`, `tdd-hybrid` | Turning a plan into issues, spec-first development, TDD. | Turning the approved PRD into vertical-slice tickets (Phase 2+), and testing the data-schema and enquiry logic. |
| `ponytail` (active) | Minimal-change engineering discipline. | Reinforces the "simplest architecture" requirement: one animation library and no backend until it's justified. |

**Gap:** there's no installed accessibility or design-system skill. Accessibility is covered by explicit requirements (§13.3, §16) and automated axe checks (§15.10) instead.

---

## 4. Target audiences and personas

| Persona | Who | Primary questions | What wins them over | Channel behaviour |
|---|---|---|---|---|
| **P1 — The Deciding Parent** (primary decision-maker and payer) | 40–55, often in Bengaluru or another Tier-1/2 city, sometimes NRI. Funds the education. | "Is this college genuine? What will it really cost? Is this person trustworthy? Are we being sold to?" | Credentials, transparency about fees and limits, a real human, and clear disclaimers. | Reads on mobile in the evening, shares links on WhatsApp family groups, prefers to call. |
| **P2 — The Aspiring Engineer** | 16–18, appearing in JEE/KCET/COMEDK (or similar). | "Which branch? CSE vs AI&ML vs ECE? What's realistic for my rank?" | Branch and programme clarity, and an expert's view of curricula. | Mobile, Instagram/YouTube, searches by rank and branch. |
| **P3 — The NEET Aspirant** | 17–20. NEET-UG, including repeaters. | "What can my score get me? Government, private or deemed? What about management or NRI quota?" | Process clarity, round timelines, honest "your options" framing. | Anxious and deadline-driven, mostly on WhatsApp. |
| **P4 — The Postgraduate Seeker** (secondary) | Graduates considering M.Tech/MBA/MCA/PG medical. | "Which programme fits my career, and is it worth it?" | The founder's academic and research depth. | Desktop and mobile, research-heavy. |
| **P5 — Influencers** (tertiary) | Teachers, school counsellors, relatives and alumni who refer families. | "Can I safely recommend this person?" | A credible About page and an easily shared profile. | Forwards links. |

**v0.3.2 owner input [OWNER DECISION OD-06]:** the core buyer is a **family seeking admission through a management-quota seat** at a college in India. P1 (the deciding parent) is therefore the primary persona, framed around management-quota admission: published fees, the official process, who to pay, and how to avoid being misled. P2 and P3 are read as the students in those families. Public copy describes the route by its official name and never as "buying" a seat (§14.1).

**Design implication:** the parent is the conversion target, and the student is the engagement target. Copy should speak to both ("you and your family"), CTAs should offer a *call* as well as a form, and every key page needs a shareable preview (Open Graph image plus a clear title).

---

## 5. Goals, non-goals and success metrics

### 5.1 Business goals

- **G1.** Generate qualified enquiries (stream and stage known, with contact consent).
- **G2.** Convert enquiries into consultations, paid or free (pricing is Q-03).
- **G3.** Make the founder's credibility recognisable and checkable.
- **G4.** Build a durable organic-search presence for admission-intent queries in our niche.
- **G5.** Set a reputation for honesty: zero complaints about misleading claims.

### 5.2 Non-goals

- Becoming an all-India college directory or ranking site [REC].
- **Promising, guaranteeing or "booking" seats, ranks or outcomes**, or any marketing that implies a seat can be obtained outside the official or institution-published process [REQ].
- *Not decided here:* whether the consultancy helps with management or NRI quota routes, makes introductions, or receives payments from institutions. Those questions are part of **BM-01**. They are neither goals nor non-goals until the owner answers them.
- Student accounts, dashboards or document uploads at launch.
- Live seat matrices, rank predictors or cut-off predictors at launch. These carry high liability, and the data is licensed or volatile (see P2 note in §17).

### 5.3 Success metrics [REC — the targets are provisional and should be re-baselined after 8 weeks of live data]

| Metric | Definition | Provisional target (first 6 months) |
|---|---|---|
| Enquiry conversion rate | Successful submissions plus WhatsApp/call clicks, divided by sessions | ≥ 3% site-wide; ≥ 5% on pathway pages |
| Qualified enquiry ratio | Enquiries with stream and stage filled in and a valid phone number, divided by all enquiries | ≥ 80% |
| Consultation booking rate | Consultations held, divided by qualified enquiries (from the CRM or sheet) | ≥ 35% |
| First response time | Median time from enquiry to first human contact | ≤ 4 working hours (an operational SLA for the owner to confirm) |
| Organic share | Organic sessions, divided by all sessions | ≥ 40% by month 6 |
| Data freshness: exposure | Hours in which any volatile value was live after its `validUntil` (measured by the daily freshness monitor, §10.4) | 0 hours, *provided* a production build succeeds at least once every 48 h. Any non-zero value is reported with its cause |
| Data freshness: coverage | Share of published records whose volatile fields are within their window (the rest show "being re-verified") | ≥ 90% during the counselling season [REC] |
| Enquiry delivery | Valid submissions confirmed by at least one channel, divided by valid submissions (§15.5) | ≥ 99.5% monthly, with 0 submissions acknowledged to the user but not stored |
| Lab performance (launch gate) | Lighthouse CI on preview builds (§16, NFR-PERF-02) | Budgets met on every P0 template |
| Field Core Web Vitals (p75, mobile) | LCP / INP / CLS from real-user data, once there's enough traffic (§16, NFR-PERF-01) | ≤ 2.5 s / ≤ 200 ms / ≤ 0.1 |
| Accessibility | axe violations (serious or critical) on templates | 0 |
| Misleading-claim incidents | Complaints or corrections about outcome or affiliation claims | 0 |

---

## 6. Competitive and reference-site analysis

All observations were made on 23 Oct 2026. **No branding, copy, layout or visual identity is reused.** Only principles are taken.

### 6.1 edukraft.in (the reference site)

**What it is.** A Karnataka-focused admission consultancy covering medical first and engineering second.

**Structure.** The navigation is grouped by *stream* (Medical ▾, Engineering ▾), then Packages, Guides ▾, About and Contact, with a persistent "Free counselling" button and a call icon. The homepage runs in this order: Hero (with a rank check and WhatsApp), Why Karnataka (seat data, NIRF), Course cards (6), "What often goes wrong vs what we do instead", a 3-step "How it works", priced packages, live counselling rounds with alerts, the counsellors section ("a real person, not a call centre"), student stories, FAQ, and a closing CTA. The enquiry modal asks for name, WhatsApp number, NEET rank/score, course and consent. The footer includes a full set of policies (terms, privacy, refund, cookies, disclaimer) and a cookie banner with a "Reject non-essential" option.

**Worth learning:**
1. **Navigation by stream and intent.** Families arrive thinking "MBBS" or "engineering", not "services".
2. **Plain no-guarantee and status statements.** Its FAQ says plainly that no one can guarantee a seat, which we adopt in our own words. It also states that it is independent and not an agent of any college or authority. We would make **an equivalent statement only if BM-01 confirms it is true.** Otherwise we'd disclose the actual relationship.
3. **A "Problem vs our approach" comparison.** A strong way to argue for a more careful, evidence-led way of choosing.
4. **Content that reacts to the counselling calendar** ("rounds now", alerts), so the site has a reason to be revisited during the season.
5. **Short forms with consent, and a full set of policy pages.**

**To avoid or do better:**
- The testimonials section is **live with unfilled placeholders** (such as "[STUDENT NAME]"), and the WhatsApp and Call links point to "#". *A site whose message is trust can't ship visible placeholders.* Our requirement: unverified slots are hidden, never shown (FR-TRUST-05).
- Several trust stats ("10,000+ careers guided", "15 years", "30-minute callback") have no source shown. Every number we show must link to its basis.
- The rounded-card, stock-photo layout is common in the category. We need a distinctive identity.
- Colleges appear mostly as lists and maps. There's no clear separation between *facts* and *advice*. This is our opportunity.

### 6.2 drlohithjj.in (the founder's profile)

**What it is.** A comprehensive academic portfolio: a single long page with anchored sections (About, Journey, Publications, Scholars, Research, Awards, Expertise, Talks, Contact) and links to LinkedIn, Google Scholar, ORCID, Scopus, Vidwan, Web of Science and YouTube.

**Use.** It is the evidence base for the founder's credibility, and the consultancy site should **link to it** ("Full academic profile →") rather than duplicate it. Its depth is right for academics but wrong for parents. The consultancy site should translate credentials into **parent-relevant meaning**. For example, "Chairs a Board of Studies" becomes *"designs the curriculum students are taught, so he knows what to look for in yours"* `[founder to approve wording]`.

### 6.3 Comparable services (genuinely researched, with limited depth)

| Site / type | Observed | Lesson |
|---|---|---|
| **Careers360** (aggregator with counselling) — medicine.careers360.com counsellor guide | An editorial guide sits beside sponsored college "Apply" CTAs and a slot-booking form. It calls itself "the best NEET counsellor". | Slot booking within content works for capturing intent. Mixing commercial relationships with advice erodes trust *when it isn't disclosed*. Our answer is disclosure that follows the facts (BM-01e, FR-TRUST-06), not a claim of being different. |
| **Avanti Fellows** (non-profit) — free admission counselling | Links directly to official MCC/AYUSH portals, publishes recorded sessions with timestamps and slide decks, names the presenter, offers a Hindi version, and uses email as the only CTA. | **Linking to official sources builds trust.** Recorded explainers are strong evergreen content (P1). Its weak CTA shows what we need to do better. |
| **Local "direct admission" consultancies** (IndiaMART listings, Odoo-hosted sites, found via search) | Management-quota and "direct admission" claims, self-described "government approved", stale dates (2014/2020). | This style of claim is the trust problem. Whatever services BM-01 confirms, never use "guaranteed seat", "government approved" or the other banned phrases (§14.1). |
| **Crimson Education India** (premium admissions consultancy) | **Couldn't be accessed** (HTTP 429). Not analysed. | Needs manual review if premium study-abroad benchmarks are wanted. |

**Not researched:** Shiksha and Collegedunia college pages in detail (they're directories, not consultancies). They can be reviewed during Phase 1 for data-presentation patterns only.

---

## 7. Sitemap and navigation

### 7.1 Sitemap (MVP = P0, ★ = indexable SEO page)

```
/                                   Home ★                                    P0
/about/                             The consultancy + founder ★               P0
/services/                          Services & how we work (process + packages) ★  P0
/engineering-admissions/            Engineering pathway hub ★                 P0
/medical-admissions/                Medical pathway hub ★                     P0
/other-programmes/                  Other UG/PG (light hub → enquiry) ★       P1
/colleges/                          College index (filterable) ★              P0
/colleges/[state]/[college-slug]/   College detail ★ (indexed only when quality gate passes, §14.4)  P0
/courses/                           Course & specialization index ★           P1
/courses/[course-slug]/             Course detail (e.g. B.E. CSE (AI & ML)) ★  P1
/guides/                            Admission guides index ★                  P1
/guides/[slug]/                     Guide article ★ (e.g. "KCET vs COMEDK")   P1 (3–5 cornerstone at launch = P0 optional, Q-09)
/faq/                               FAQ ★                                     P0
/contact/                           Contact + enquiry + map ★                 P0
/enquire/                           Focused enquiry flow (no nav distractions) P0 (noindex)
/enquire/thank-you/                 Confirmation + next steps                  P0 (noindex)
/stories/                           Verified student stories                  P2 (gated by FR-TRUST-05)
/locations/[city]/                  Location landing pages                    P2
/privacy/ /terms/ /disclaimer/ /cookies/ /refund/   Legal                    P0 (refund only if paid services)
/sitemap.xml /robots.txt /404       Technical                                 P0
```

### 7.2 Primary navigation [REC]

Desktop (left to right, v0.3 labels from the Decision Atlas spec): **Mark + wordmark** · Engineering · Medical · Explore colleges · About · How we help · *(right)* `Call` (icon plus number at ≥1280 px) · **[Start a conversation]**. A right-edge scroll rail runs on desktop and tablet (§11.5).

- *Engineering* and *Medical* open a **two-column mega-panel**: on the left the pathway hub, exam/route links and key guides; on the right a "Start here" card with the stage selector (§12.1.1). The *Medical* panel shows the scope note from §2.5: official process information (M1). Personalised recommendations are listed only once LG-03 passes.
- Guides and FAQ sit in the footer and in context. They're intentionally left out of the top level to keep it to five items.
- Mobile: Logo · [Call icon] · [Menu]. A persistent **bottom action bar** offers *WhatsApp* · *Call* · *Enquire* (§14.2).

### 7.3 Footer navigation

There are four columns (Pathways, Colleges and Courses, The Consultancy, Help), the legal row, the disclaimer paragraph (§14.6), the registered entity details `[PLACEHOLDER]`, and a link to the founder's academic profile.

---

## 8. Functional requirements

Format: **ID — requirement — priority — acceptance criteria (AC)**.

### 8.1 Global and navigation (NAV)

| ID | Requirement | P | Acceptance criteria |
|---|---|---|---|
| FR-NAV-01 | A sticky header that hides on scroll-down and reveals on scroll-up | P0 | After scrolling down more than 120 px the header hides; any scroll-up shows it within 200 ms. It is always visible while focus is inside it. It never covers a focused element (`scroll-padding-top` is set). |
| FR-NAV-02 | Mega-panels for Engineering and Medical | P0 | They open on click and on Enter/Space, close on Esc or outside click, and the toggle has `aria-expanded`. On hover-capable devices they open on hover after 120 ms intent. Focus never gets trapped. |
| FR-NAV-03 | A mobile menu as a full-screen sheet | P0 | Focus is trapped while it's open and returns to the trigger on close. Body scroll is locked. It is operable at 320 px width. |
| FR-NAV-04 | A persistent mobile action bar (WhatsApp, Call, Enquire) | P0 | Visible below 768 px on every page except `/enquire/`. It doesn't cover the cookie banner or form submit buttons (it hides while the soft keyboard is open). |
| FR-NAV-05 | Breadcrumbs on all inner pages | P0 | Visible, and matched by `BreadcrumbList` JSON-LD. |
| FR-NAV-06 | A skip-to-content link | P0 | It is the first focusable element and becomes visible on focus. |

### 8.2 Enquiry and consultation (ENQ)

| ID | Requirement | P | Acceptance criteria |
|---|---|---|---|
| FR-ENQ-01 | A short enquiry form (fields in §14.3) | P0 | Required fields: name, phone, "I am a" (student/parent/other), stream, stage, the age and guardian fields from FR-PRIV-05, and consent. The form is a real `<form method="post">`. JavaScript is needed for spam verification but not for transport (FR-ENQ-11). Validation runs on submit. After the first attempt, each field re-validates live. The first error goes to a visible alert region, fields get `aria-invalid` and `aria-describedby`, focus moves to the first invalid field, values are kept, and nothing shakes (§12.4). |
| FR-ENQ-02 | Context capture | P0 | Hidden fields record the source page path, the college/course slug (if any), the CTA id, the UTM parameters, and an idempotency key generated when the form is first rendered. These show up in the lead record. |
| FR-ENQ-03 | Spam protection | P0 | Every submission carries a Cloudflare Turnstile token (managed mode), which is verified server-side. Submissions also pass a honeypot field, a server-side rate limit (≤5 per IP per hour) and server-side validation. A submission without a valid token is rejected and never stored. The user sees a clear message with call, WhatsApp and email alternatives, never a silent drop. |
| FR-ENQ-04 | Delivery | P0 | Handled as in §15.5. The **lead store is the primary channel**, and the **email notification is the secondary**. The user sees "Received" only after at least one channel confirms the write. Partial failures raise an alert and are reconciled within 1 working day. Repeat submissions with the same idempotency key create one lead. |
| FR-ENQ-05 | Confirmation | P0 | The thank-you page shows a reference ID, the expected response time `[PLACEHOLDER: SLA, Q-10]`, a WhatsApp deep link, "what to prepare for the call" (marks sheet, rank card, budget range), and the scope statement for the chosen stream. For medical, that's the M1 wording until LG-03 passes (FR-MED-02). |
| FR-ENQ-11 | Fallback when JS is off or Turnstile is unavailable | P0 | **No JS:** the form fields still render. The submit button is `disabled` in the HTML, and a visible notice says the online form needs JavaScript for spam protection. The notice offers `tel:`, `wa.me` (page context only) and `mailto:` links, with no personal data in any URL. **JS on, but Turnstile fails to load, errors or times out (10 s):** the same notice appears, and whatever the user typed stays in the fields. **JS on, but `fetch` fails:** the form falls back to a native POST that carries the token. The server answers with a 303 redirect to the thank-you page, or with a server-rendered error page that offers the alternatives. Each path has a Playwright test (§15.10). |
| FR-ENQ-06 | WhatsApp click-to-chat with a prefilled context message | P0 | Uses `https://wa.me/<number>?text=` with the page context (for example, "Hi, I'm asking about B.E. CSE at …"). **No personal data goes in the URL**, only page context. |
| FR-ENQ-07 | Click-to-call | P0 | `tel:` link, tracked as a conversion event. |
| FR-ENQ-08 | Online slot booking (Cal.com or similar embed) | P1 | Booking writes to the owner's calendar and the lead store, and sends the confirmation email. |
| FR-ENQ-09 | Paid consultation checkout (Razorpay) | P2 | Only if Q-03 decides on paid consultations. Requires the refund policy page first. |
| FR-ENQ-10 | Contextual enquiry from a college or course page | P0 | The CTA opens the enquiry with the college/course prefilled and visible ("About: XYZ College — B.E. CSE"), and the user can edit it. |

### 8.3 Discovery: colleges and courses (DISC)

| ID | Requirement | P | Acceptance criteria |
|---|---|---|---|
| FR-DISC-01 | College index with filters: stream, state, city, institution type, programme, admission route/exam | P0 | Filters combine with AND. Results update within 100 ms on a mid-range device (fewer than 1,000 records, client-side). The count is announced via `aria-live`. |
| FR-DISC-02 | Filter state in the URL | P0 | The URL query reflects the filters, so a link can be shared or bookmarked and back/forward work. On first load, a URL with filters renders the filtered list on the server or at build time for that state where it's an SEO hub, or restores the filters on the client. |
| FR-DISC-03 | Text search across college name, city and programme | P0 | Case- and diacritic-insensitive, tolerant of common abbreviations (for example "RVCE", "BMSCE") via an `aliases` field. |
| FR-DISC-04 | Empty and low-result states | P0 | Zero results shows "We may still be able to help" with an enquiry CTA carrying the filter context, plus one-click "remove last filter". |
| FR-DISC-05 | College detail page (§12.2) | P0 | Every fact shows its source and verified date. Stale facts follow §10.4. The CTA carries the context. |
| FR-DISC-06 | Course/specialization index and detail | P1 | Course pages explain the programme in the founder's academic voice and list the colleges in our index that offer it. |
| FR-DISC-07 | Compare up to 3 colleges side by side | P2 | Only facts that have a source, with a "verified on" date per cell. |
| FR-DISC-08 | Map view | P2 | Requires a licensing review of the tiles (OSM is fine) and doesn't block the list view. |
| FR-DISC-09 | Rank or cut-off "predictor" | **Not planned** | High liability. Reconsider only with official data and a legal review. |

### 8.4 Trust and content (TRUST)

| ID | Requirement | P | Acceptance criteria |
|---|---|---|---|
| FR-TRUST-01 | A founder credential ledger linking to sources | P0 | Each credential links to evidence: profile site, Google Scholar, ORCID, institution page. |
| FR-TRUST-02 | The visual grammar of Fact versus Guidance (§10.3) | P0 | 100% of college/course facts render as `<Fact>` with a source. Advice renders as `<GuidanceNote>` with an author and date. A lint check fails the build if a fact field has no `source`. |
| FR-TRUST-03 | Pre-launch claim review | P0 | Every claim on a published page appears in the claims register (a sheet: claim, evidence, approver, date). It's signed off by the owner. |
| FR-TRUST-04 | Disclaimers (§14.6) | P0 | A footer disclaimer on every page, plus a contextual disclaimer near fees, routes and outcomes. |
| FR-TRUST-05 | Testimonials only when verified | P1 | Shown only with written consent on file, a real first name plus initial, programme and year. Unverified entries are **never rendered**. The section is hidden if there are fewer than 3 approved entries. |
| FR-TRUST-06 | A "How we're paid" statement that describes the confirmed BM-01 model | P0 | It covers the fees families pay and any payment or benefit from institutions (BM-01e). The copy variant is bound to the BM-01 answers and can't be published until LG-02 passes. A college page whose record has `commercialRelationship` other than `none` shows a disclosure next to its CTA. |
| FR-TRUST-07 | A visible "last reviewed" date on guides and pathway pages | P0 | It's rendered from front-matter, and the build warns when it's older than 180 days. |
| FR-TRUST-08 | No guaranteed outcomes and no misleading claims | P0 | A build-time content lint fails on any banned phrase (§14.1) in content files, component strings, metadata or JSON-LD. The only exceptions are the quoted brochure examples in the illustrative signal scanner (§12.1.3), which must be listed in the claims register. Before launch, a manual review against the claims register covers every page. |

### 8.5 Content administration (ADMIN)

| ID | Requirement | P | Acceptance criteria |
|---|---|---|---|
| FR-ADMIN-01 | All college, course and guide content is stored as schema-validated files in the repo | P0 | An invalid record fails the build with a readable error naming the file and field. |
| FR-ADMIN-02 | Freshness enforcement, report and alerts (§10.4) | P0 | A scheduled production build runs **daily**. Each build hides volatile values that fall inside the 48-hour lookahead and publishes `/build-info.json`. A weekly email reports expired, expiring (≤30 days) and stale records plus broken source links. Any failed scheduled build alerts the owner and the developer within 1 hour. |
| FR-ADMIN-03 | A browser-based editor for the owner (Git-backed CMS, e.g. Sveltia/Decap) | P1 | The owner can edit a college record and publish it through a reviewed commit without touching code. |
| FR-ADMIN-04 | A lead store the owner can view and annotate (sheet or CRM) | P0 | It has columns for status (new / contacted / consult booked / closed), owner notes, and the consent timestamp. |
| FR-ADMIN-05 | Seasonal notices ("Counselling round 2 opens…") | P1 | A site-wide notice bar driven by a dated content file. It shows automatically from `startsOn` and hides after `expiresOn`. |

### 8.6 Compliance and privacy (PRIV)

| ID | Requirement | P | Acceptance criteria |
|---|---|---|---|
| FR-PRIV-01 | Notice and consent at collection, designed against the DPDP Act 2023 and DPDP Rules 2025 (§19.5) | P0 | A plain-language notice next to the form states what data we collect, why ("to contact you about admission guidance"), how to withdraw consent, and who to contact with a grievance. There is an unticked consent checkbox and a link to the privacy notice. The version of the consent text is stored with each lead. **Legal counsel validates the wording and mechanism against the provisions in force on the launch date (LG-05). This PRD is not legal advice.** |
| FR-PRIV-02 | Cookie and analytics consent | P0 | If cookieless analytics are used (recommended, §14.7), no banner is needed for analytics. If any advertising pixel is added, a banner with an equally prominent "Reject" button is required before it loads. |
| FR-PRIV-03 | A data deletion request route | P0 | The privacy page gives an email address. The process is documented: delete the lead within 30 days `[legal to confirm]`. |
| FR-PRIV-04 | Lead data retention | P0 | Leads are deleted on a documented schedule. The working proposal is 24 months with no engagement `[REC; legal counsel sets the actual period, §19.5]`. |
| FR-PRIV-05 | Students who may be under 18 | P0 | The form asks whether the person submitting is a parent/guardian or a student, and asks students whether they're 18 or over. For a student under 18, the form collects a parent or guardian's name and phone, and the parent or guardian gives the consent. **How that consent is verified** is decided by legal counsel before launch (LG-05, §19.5). The site does no tracking, behavioural monitoring or targeted advertising, and has no advertising pixels on any page. Analytics are cookieless and record no personal data (§14.7). |

### 8.7 Medical scope (MED)

| ID | Requirement | P | Acceptance criteria |
|---|---|---|---|
| FR-MED-01 | The medical hub presents M1 content, plus M1-P if BM-01b covers medical, until LG-03 passes | P0 | Every process statement renders as a `Fact` with an official source. The scope note is visible in the first screen of `/medical-admissions/` and in the Medical mega-panel. While LG-03 is closed, no medical page uses personalised-advice CTAs or copy such as "get your college shortlist" or "choice-filling strategy". |
| FR-MED-02 | Wording and routing for medical enquiries | P0 | When stream = medical, the form shows the scope statement before submit and again on the thank-you page. The lead is tagged `scope: M1` (or `M2` after LG-03), so whoever replies knows what may be offered. |
| FR-MED-03 | Schema guard on medical guidance | P0 | The build fails if a `GuidanceNote` attached to a medical, dental or AYUSH record, or to a medical `Course`, names an author who lacks `medicalAdviceApproved: true` in `advisers.yaml`. |
| FR-MED-04 | Adviser disclosure | P0 once LG-03 passes | The adviser's name, role and basis of expertise appear on About and the medical hub, backed by an entry in the claims register. |

---

## 9. User journeys and acceptance criteria

### J1 — A parent from WhatsApp to a call (mobile, P0)

1. A parent receives a shared link to `/engineering-admissions/` in a family WhatsApp group.
2. The preview card shows the title, a one-line promise and the brand image (an OG image).
3. On the page: in the first screen they see what the consultancy does, who leads it (a portrait plus "Professor & HOD, 20+ years"), and a WhatsApp or Call action in the bottom bar.
4. They scroll through "How engineering admission works" (a timeline of exams and rounds) and "How we help".
5. They tap **Call** or **WhatsApp**.

**AC:** The first screen at 360×740 shows the H1, the founder credential line, and the bottom action bar, with no layout shift. Call and WhatsApp work in one tap. The `contact_click` event is recorded with `channel` and `page`. LCP is ≤ 2.5 s on a throttled "Slow 4G, mid Android" profile.

### J2 — A student from search to a college to an enquiry (P0)

1. The student searches "BMS College of Engineering CSE fees". [ASSUMPTION: BMSCE is used only as an example of a record type.]
2. They land on `/colleges/karnataka/[slug]/`. They see the facts (programmes, route, official fee link, accreditation), each stamped "Source: official site · Verified 12 Aug 2026".
3. They read the founder's ✎ guidance note: "What to look at in this department."
4. They tap "Ask about this college". The enquiry opens with the college prefilled. They submit.

**AC:** The college and programme are visible and editable in the form. The submission includes `college_slug`. The thank-you page shows a reference ID. If the fee's `validUntil` falls within the build's 48-hour lookahead (§10.4), the page shows "Fee information is being re-verified — ask us" instead of a number.

### J3 — From the homepage to a booked consultation (desktop, P0/P1)

1. They land on Home. The hero stage selector reads "I'm exploring **Engineering** and I'm **in Class 12**". They press "Show my pathway".
2. They go to the Engineering hub, scrolled to the section for that stage.
3. They read Services, then press "Book a consultation" and go to `/enquire/` (P0) or the slot picker (P1).

**AC:** The selector works with the keyboard alone and passes its choices to the destination as query parameters, and the destination scrolls to and highlights the matching section. The enquiry form arrives with the stream and stage prefilled.

### J4 — No results in discovery (P0)

The student filters "Medical · Odisha · Deemed" and gets 0 results.
**AC:** The empty state shows the message, the filters as removable chips, an enquiry CTA with `filters` in context, and a "Browse all medical colleges" link. No dead end.

### J5 — Keyboard and screen-reader user (P0)

**AC:** Every journey above can be completed with keyboard alone. Focus is always visible (a 2 px outline with ≥3:1 contrast). Live regions announce filter result counts and form errors. There are no keyboard traps. All motion respects `prefers-reduced-motion` (§13.3).

### J6 — Reduced motion and low-end devices (P0)

**AC:** With `prefers-reduced-motion: reduce`, there are no transforms or parallax and no scroll-linked animation. Content appears instantly or with opacity fades of 150 ms or less. On devices with `navigator.hardwareConcurrency ≤ 4` or `saveData`, decorative motion (marked "D" in §13) is skipped.

### J7 — A NEET-UG family on the medical hub (mobile, P0)

1. A parent lands on `/medical-admissions/` from a search for "NEET counselling process".
2. The first screen shows the H1, the scope note ("Official process information: exams, counselling authorities, rounds, deadlines and documents, from official sources"), and the action bar.
3. They read the route diagram (MCC for AIQ and deemed seats, state authority), each step stamped with its source.
4. They tap **Enquire**. The stream is prefilled as Medical, and the scope statement appears above the submit button.

**AC:** No medical page shows personalised-advice wording or a medical `GuidanceNote` while LG-03 is closed. The lead is stored with `scope: M1`. The thank-you page repeats the scope statement. Every process Fact links to an official source.

### J8 — No JavaScript, or Turnstile blocked (P0)

**AC:** With JS disabled, the enquiry page renders every field, a disabled submit button, and a visible notice with working `tel:`, `wa.me` and `mailto:` links. With JS enabled but `challenges.cloudflare.com` blocked, the same notice appears within 10 s, and the typed values stay in the fields. With JS enabled and the fetch intercept disabled, a native POST carrying a valid token redirects with a 303 to `/enquire/thank-you/?ref=…`.

---

## 10. College and course data model and content governance

### 10.1 Principles

1. **Curated, not comprehensive.** We publish only records we have verified. A launch set of about 25–40 colleges is enough (Q-07). Engineering colleges come first, in the regions where the consultancy actually advises families.
2. **Every fact has provenance:** a source, a date, and the person who verified it.
3. **Facts and guidance are stored as different types** and rendered with different components (FR-TRUST-02).
4. **We link to official sources and never copy them.** We don't reproduce prospectus text, logos or photographs without permission. Factual data points such as fee amounts, intake and accreditation status are restated with attribution and a link.
5. **Stale data is withheld before it expires.** Volatile fields stop showing at the first build inside their lookahead window, so they're gone before `validUntil` (§10.4).
6. **Guidance has an accountable author.** Medical guidance additionally needs an approved adviser (§2.5, FR-MED-03).

### 10.2 Entities (an illustrative schema sketch, not code)

```
Source            { id, kind: official-site | prospectus | regulator | counselling-authority | nirf | other,
                    publisher, title, url, accessedOn, archivedUrl? }

Fact<T>           { value: T, sourceId, verifiedOn: date, verifiedBy: initials,
                    academicYear?: "2026-27",
                    validUntil?: date,   // REQUIRED for volatile fields (fees, intake, quota availability,
                                         // round dates); inclusive, end of day IST; no default is derived
                    note? }

College           { slug, name, aliases[], state, city, address?, officialWebsite: Fact<url>,
                    institutionType: Fact<government | govt-aided | private | deemed | central | other>,
                    affiliation?: Fact<string>          // affiliating university
                    approvals?: Fact<string[]>          // AICTE / NMC / DCI recognition as published
                    accreditation?: Fact<{body, grade?, scope?, validUntil?}[]>
                    nirf?: Fact<{year, category, rank-or-band}>
                    streams: (engineering | medical | dental | ayush | management | other)[]
                    programmes: ProgrammeOffering[]
                    guidance: GuidanceNote[]
                    commercialRelationship: unknown | none | referral | commission | other
                                         // internal, REQUIRED; set per BM-01d/e; anything other than
                                         // `none` renders a disclosure; `unknown` blocks publishing after LG-02
                    featured: boolean
                    lastReviewedOn, reviewer }

ProgrammeOffering { courseSlug, level: UG | PG, degree, specialization,
                    durationYears?: Fact<number>,
                    routes: Fact<AdmissionRoute[]>,     // as officially published
                    intake?: Fact<number>,             // volatile
                    fees?: Fact<{amount, period: year | total, quota?, inclusions?}[]>,   // volatile
                    officialProgrammeUrl?: Fact<url> }

AdmissionRoute    { exam: JEE-Main | JEE-Adv | KCET | COMEDK | NEET-UG | NEET-PG | other,
                    authority: JoSAA | CSAB | KEA | COMEDK | MCC | state-authority | institution,
                    quota?: government | management | NRI | AIQ | state | other }

Course            { slug, name, stream, level, summary (founder voice), whoItSuits,
                    careerDirections, relatedCourses[], guidance: GuidanceNote[] }

GuidanceNote      { id, authorId → Adviser, writtenOn, body (≤120 words),
                    kind: what-to-check | fit | caution | process-tip }

Adviser           { id, name, role, basisOfExpertise, evidenceRef (claims register),
                    streams[], medicalAdviceApproved: boolean }   // advisers.yaml; FR-MED-03

Guide (article)   { slug, title, stream, summary, body, sources[], author, publishedOn, reviewedOn }

Notice            { id, title, body, link, startsOn, expiresOn, stream? }   // seasonal banner
```

### 10.3 How the site separates verified facts from guidance

| | Verified fact (`<Fact>`) | Consultancy guidance (`<GuidanceNote>`) |
|---|---|---|
| Content | A data point from an official or public source | An opinion, an interpretation, or advice |
| Visual | Set in ink. A mono source stamp underneath: `SOURCE · Official website · VERIFIED 12 AUG 2026` | A ✎ annotation (§11.8): paper on ink, or ink on a paper band, with the author's initials (for example "— L.J.J." on engineering notes) and a date |
| Interaction | The stamp links to the source (opens in a new tab and says so) | No source link. May link to a guide |
| Schema | `Fact<T>`; `sourceId` is required | `GuidanceNote`; `author` is required |
| Micro-disclaimer | "From official sources as of the date shown. Always confirm with the institution." | "Our professional opinion, not an official statement." |

### 10.4 Freshness and outdated information

**The architectural constraint.** The site is static HTML. A page can't change at the moment a timestamp passes unless something rebuilds it, or a runtime check intervenes. So freshness is enforced **at build time, with a lookahead**, and builds run **daily**. A runtime check would be an optional extra, never the guarantee.

#### 10.4.1 Field classes

| Field class | Examples | Authoritative expiry | Behaviour |
|---|---|---|---|
| Volatile | Fees, intake, quota availability, round dates | `validUntil` is **required**: an inclusive date, ending at 23:59 IST. A volatile Fact without it **fails the build** (no derived defaults) | Hidden from the first build where `validUntil < buildTime + 48 h`. In its place the page shows "Being re-verified for [year] — ask us", with an enquiry CTA |
| Semi-stable | Programmes offered, routes, approvals | `verifiedOn` + 12 months | Stays visible. An amber stamp appears from the first build after the window passes: "Last verified 14 months ago — may have changed" |
| Issuer-dated | Accreditation, NIRF | The issuer's validity (`validUntil`), or the next NIRF edition | Shown with its year. Expired accreditation is hidden, using the same lookahead rule as volatile fields |
| Stable | Name, city, official website | `verifiedOn` + 24 months | The stamp date stays visible. The link checker catches dead URLs |

A page loses `indexable` status when more than 50% of its facts are hidden or flagged (§14.4).

#### 10.4.2 Rebuild schedule and enforcement [REC, D-12]

| Element | Specification |
|---|---|
| Scheduled build | A GitHub Actions cron job, **daily at 02:00 IST**, rebuilds and deploys production. Content merges trigger extra builds. |
| Lookahead | **48 h**: twice the build interval. A value expiring before the next build, or the one after, is already hidden. One failed build therefore exposes nothing. |
| Build output | `/build-info.json` (public, no personal data) contains `builtAt`, `nextVolatileExpiry`, and counts of values that are hidden, flagged and live. |
| Failed build | Production keeps serving the last successful deployment, which is Cloudflare Pages' default. The GitHub Actions failure email goes to the owner and the developer within 1 hour. |
| Freshness monitor | A separate scheduled job **every 6 hours** fetches the live `/build-info.json`. It raises an alert if `builtAt` is more than 30 h old, or if `nextVolatileExpiry` is less than 24 h away. |
| Escalation | After a second consecutive failure, the developer fixes the cause or runs a manual deploy the same day. **Emergency suppression:** set `suppress: true` on the affected records (or roll back to an older deployment with the values hidden), then deploy. Target time: under 2 hours. |
| Optional runtime guard (P1) | A small script compares `data-valid-until` attributes against the visitor's clock and swaps expired values for the re-verification text. This is defence in depth only. It doesn't help visitors without JS, and the guarantee doesn't depend on it. |

#### 10.4.3 Freshness report

A build artefact on every build, and a **weekly email every Monday** to the owner and the editor. It lists:
1. Values hidden because they expired.
2. Values expiring within 30 days.
3. Semi-stable facts past their window.
4. Source URLs that are broken or redirect (from the link checker).
5. Builds that failed or were missed in the past week, and any exposure hours.

#### 10.4.4 Measurable guarantee

> **No volatile value is served after its `validUntil` date, provided that at least one production build succeeds in every 48-hour window.** Every lapse is detected within 6 hours by the freshness monitor. Lapses are reported as "exposure hours" in the weekly report, with a target of 0 (§5.3).

The site does **not** promise "zero stale values at every instant" on any other basis.

### 10.5 Admin workflow

1. **Research:** a researcher (the owner or an assistant) creates or edits a record. At P0 that means a YAML file and a pull request. At P1 it happens in a Git-backed CMS UI.
2. **Validate:** CI runs schema validation, the source-link checker and the freshness report.
3. **Review:** changes to fees and accreditation are confirmed against the source by a second person [REC two-person rule; Q-10].
4. **Publish:** a merge triggers a deploy, which takes about 2 minutes on a static host. Git history serves as the audit trail.
5. **Maintain:** the daily scheduled build enforces expiry, and a weekly email delivers the freshness report (§10.4). Before each counselling season (around Apr–Jul [ASSUMPTION]), all volatile fields are reviewed in bulk.

No scraping and no licensed database (A-05). If one is licensed later, it can be imported into the same schema with `Source.kind = licensed`.

---

## 11. Frontend creative direction: "Decision Atlas"

### 11.0 How v0.3 changes the direction

In v0.3 the owner supplied a motion-first design specification, the **"Decision Atlas"**, as the basis for the design. This section merges that specification with the parts of v0.2 that must survive: the Fact-versus-Guidance system, the scope rules from BM-01 and the medical tiers, accessibility, and the trust boundaries. Wherever the two documents conflict, the resolution is recorded below. Nothing here re-opens an owner decision.

| # | Owner Decision Atlas spec says | v0.2 said | v0.3 resolution | Status |
|---|---|---|---|---|
| 1 | Midnight-ink "map room" palette, Space Grotesk / Manrope / DM Mono, orbit map, signal line, atlas stamp | Margin & Ledger: paper, ink, red pen; Newsreader / Plex | **Decision Atlas becomes the visual direction.** Margin & Ledger devices that carry meaning are kept and translated: the source stamp becomes the mono status stamp, red-pen marginalia become route annotations, ruled paper becomes paper bands | **[OWNER DECISION] OD-03** |
| 2 | Native motion first (CSS → IntersectionObserver → rAF → FLIP → SVG). "Do not ship an animation library for a single small interaction" | GSAP as the single library | ~~Native-first for the prototype~~ (Phase 2 measured native motion within budget). **Superseded by OD-08: GSAP drives all motion**, with MOTION.md values only | **[OWNER DECISION] OD-08** (was D-07) |
| 3 | Continuous idle motion (float, radius morph every 7 s, node drift, a signal highlight every 5 s) | "No motion longer than 5 s without a pause control" | Kept, **with a visible Pause motion control** (WCAG 2.2.2), automatic pause off-screen, and a static default under reduced motion | [REQ] D-18 |
| 4 | About metrics count up on entry | No count-ups on numbers | Numbers **appear through a mask at their final value**, never counting through intermediate values. Only verified, stable figures (20+ years, 60+ FDPs) appear. Citations and h-index are not shown | [REC] |
| 5 | Atlas stamp text "NO GUESSWORK" | — | **Replace it.** The reference site's taglines use "without the guesswork" and "Skip the guesswork" (§6.1), and we don't reuse other sites' copy. Proposed: **"FEWER UNKNOWNS"**, alternates "OPEN MAP" and "SIGNAL CHECKED" | **[OWNER DECISION] OD-04**: "FEWER UNKNOWNS" |
| 6 | Client-side routing, `/manus-routes.json`, port 3000, `0.0.0.0` | Astro static, multi-page | Those are **prototype-tool requirements**, honoured only if the prototype is built in that tool. Production stays a static multi-page site. Route continuity comes from cross-document View Transitions, and focus handling is native | [UNRESOLVED] D-17 |
| 7 | Illustrative sample college data | Verified Facts only | **Compatible.** Prototype data carries an "Illustrative sample" label on every record. Production uses verified Facts (§10). The sample label can never ship to production (lint) | [REQ] |
| 8 | Enquiry: email **required**, phone required, pathway, message, acknowledgement; validate on submit | Phone required, email optional; I am a, stage, age/guardian; validate on blur | Merged form (§14.3): adds pathway "Still exploring" and "Other undergraduate". **Email is optional** (OD-05), for minimisation and the phone/WhatsApp habits of Indian families. Validation runs on submit, then live per field after the first attempt | **[OWNER DECISION] OD-05** |
| 9 | WhatsApp placeholder opens a toast | Contact details from Q-11 | The toast exists in the prototype only. Production needs LG-07 | [REQ] |
| 10 | Enquiry action visible in the header on mobile | Header hides on scroll; mobile action bar | The header CTA stays. The mobile action bar is kept for call and WhatsApp. When the header hides, the action bar still offers Enquire | [REC] |
| 11 | Founder: no quote attributed unless supplied | Pull quote `[PLACEHOLDER]` | Compatible. The oversized quote mark is used **only** once the founder supplies and approves a statement. Until then the section opens with a mono label instead | [REQ] |
| 12 | Medical pages: slower, more careful, with a disclaimer first | M1/M2 tiers, LG-03 | Compatible and reinforcing. Medical motion uses the `measured` easing and timing set (§13.2) | [REQ] |

### 11.1 The idea

> **The visitor stands at the centre of a map. The site doesn't hand them an answer; it brings the next useful question closer.**

Indian admissions are a network, not a list. Exams feed counselling authorities. Authorities run rounds. Rounds lead to institutions, and each institution offers branches. Families are lost because nobody shows them the network, not because they lack information. The Decision Atlas draws that network. Routes are lines, entities are nodes, the visitor is the core, and **relevance is shown as gravity**: answering a question pulls related nodes closer and lets unrelated ones fade.

**What makes it specific to this niche, rather than generic "orbit" art:**
1. **The nodes are real admission entities, typed by shape:** exam (●), counselling authority (■, a soft square), institution (◎), branch or programme (◆), open question (○?). In the hero they are generic (Engineering, Medical, Colleges, Ask). On the pathway panels they become the actual entities (JEE Main → JoSAA, KCET → KEA, COMEDK; NEET-UG → MCC / state authority).
2. **The outer ring is the counselling season.** It's divided into Results → Registration → Choice filling → Allotment rounds → Reporting. A small "season hand" points to the current phase, driven by a dated `Notice` with its source. If the notice is stale, the hand turns yellow (verify). In the prototype the hand is labelled illustrative.
3. **Line style tells the truth.** A **dashed** line is a *possible* route. A **solid** line is a step taken from an official source. Lines never imply a guaranteed outcome.
4. **The signal colours are an information-status grammar, not decoration** (§11.8). Every colour comes with a shape glyph and a word, so colour is never the only signal.
5. **Gravity, not recommendations.** The hero's stage selector ("I'm exploring [Engineering ▾] and I'm [in Class 12 ▾]") moves nodes. Nothing on the page ever says "you should choose X".

### 11.2 What we avoid (non-negotiable)

- No blue-purple gradients, glassmorphism or arbitrary blobs. Organic shapes are allowed only as atlas geometry: rings, node masks, orbs with a meaning.
- No 3D/WebGL, particles, custom cursors, sound or scroll-jacking.
- No continuous fast rotation, flashing, shaking or "limited seats" urgency.
- No count-through numbers, auto-carousels or unsourced statistics.
- No identical centred card grids. Use asymmetric two-column layouts, sticky labels and full-bleed bands instead.

### 11.3 Colour

Base tokens are the owner's (Decision Atlas spec). The **`-ink` variants are added** so that each signal colour can also be used as text on paper with AA contrast.

| Token | Hex | Role | On ink `#0b1120` | On paper `#f3f0e8` |
|---|---|---|---|---|
| `--ink` | `#0b1120` | Base "map room" ground | — | text ≈ 17:1 |
| `--ink-soft` | `#131d32` | Raised panels, rails | — | — |
| `--paper` | `#f3f0e8` | Text on ink; paper interruption bands | ≈ 16:1 | — |
| `--paper-deep` | `#e8e4d8` | Cards on paper bands | — | — |
| `--mint` | `#8fffe0` | **Next step / clarity / primary action** | ≈ 15:1 | ✗ never as text on paper |
| `--mint-dark` | `#45c6ad` | Mint strokes and fills on paper (non-text) | — | decorative only |
| `--mint-ink` | `#0b6b58` *(added)* | Mint meaning as text on paper | — | ≈ 5.6:1 |
| `--coral` | `#ff745c` | **Decision point**; the human, energetic accent | ≈ 7:1 | ✗ as text |
| `--coral-ink` | `#b3402b` *(added)* | Coral meaning as text on paper | — | ≈ 5:1 |
| `--yellow` | `#f4d35e` | **Verify / caution** (official check needed, stale data, medical scope) | ≈ 12:1 | ✗ as text |
| `--yellow-ink` | `#7a5b00` *(added)* | Verify meaning as text on paper | — | ≈ 5.5:1 |
| `--blue` | `#86a9ff` | **Official information layer / alternate route** | ≈ 8:1 | ✗ as text |
| `--blue-ink` | `#2f53b8` *(added)* | Information meaning as text on paper | — | ≈ 6:1 |

Contrast values are approximate. They are confirmed with a contrast checker during `brand-intake`. Proportions: ink about 65%, paper bands about 25%, signals at most about 10% together, and mint is the only signal that may cover large areas (the primary button).

### 11.4 Typography

| Role | Typeface (OFL, self-hosted, subset) | Use |
|---|---|---|
| Display | **Space Grotesk** (variable 300–700) | Hero and section headlines, route names, large numerals. `display-xl` clamp(3rem → 7rem), leading 0.92, tracking −0.035em, weight 500 |
| Body | **Manrope** (variable 200–800) | Paragraphs and forms. 17 px / 1.6, measure 60–70ch |
| Interface | **DM Mono** (400/500) | Route labels, status stamps, step numbers, metadata. 12 px uppercase, tracking 0.08em |

- **Indic path (P2):** neither Space Grotesk nor Manrope covers Devanagari or Kannada. Pair them with Noto Sans Devanagari and Noto Sans Kannada, metric-adjusted.
- **Fallbacks:** metric-matched with `size-adjust`. The hero must read and work before the web fonts load.
- **Mobile:** the hero headline may intentionally run off the right edge by up to one glyph, clipped with `overflow-x: clip` on the section. It must never cause horizontal page scroll.

### 11.5 Signature devices

| Device | Description | Where |
|---|---|---|
| **Orbit map** | 3 organic rings (inner: *you*; middle: routes; outer: the counselling season), typed nodes, and a `YOUR PATH` core. SVG rings with HTML node links on top, so they're keyboard-focusable | Hero; reduced versions on hubs |
| **Signal line** | A 1.5 px mint line that runs the length of the page at a fixed x-position (desktop column 1 boundary). It carries the flattened hero rings, becomes the pathway route line, then the method progress line | All pages |
| **Atlas stamp** | An irregular circular seal with type set on a circular path (`FEWER UNKNOWNS · OPEN MAP ·`). It "presses" once at moments of clarity | Method section, enquiry confirmation |
| **Route annotations** | DM Mono labels such as `R-02 · MEDICAL · VERIFY WITH MCC` that sit on lines like map labels. They replace v0.2's red-pen notes | Everywhere data appears |
| **Status stamps** | Rectangular mono stamps (`◆ SOURCE · KEA · VERIFIED 12 AUG 2026`, `▲ VERIFY · DATES CHANGE EACH CYCLE`). Static: stamps never animate on data | College pages, hubs |
| **Paper bands** | Full-bleed paper interruptions (Method, college detail facts) where reading density is highest | Method, detail pages |
| **Scroll rail** | A thin right-edge rail with one segment per section and the current section name in DM Mono | Desktop and tablet |

### 11.6 Imagery and art direction

- **No photography in the hero.** The atlas is the hero image, which removes the largest LCP risk and avoids stock imagery.
- **Founder portrait:** used only after an approved, accurate image is supplied (Q-08). It's placed in Section 04 with a duotone ink/mint treatment, and never in the hero.
- **College imagery:** none without written permission. Detail pages use a typographic masthead plus a small atlas glyph that places the city on a minimal India outline.
- **Illustration:** only atlas geometry and route diagrams. No people illustrations.

### 11.7 Design primitives (component inventory)

`AtlasMap`, `AtlasNode` (typed), `SeasonRing`, `SignalLine`, `ScrollRail`, `AtlasStamp`, `RouteAnnotation`, `StatusStamp`, `Fact`, `GuidanceNote`, `StageSelector`, `PathwaySwitch` (ARIA tabs), `RouteOrb`, `MethodSteps`, `CatalogueCard` (renamed visually to "Atlas card"), `LedgerTable`, `FilterBar`, `EnquiryForm`, `Disclosure`, `MotionToggle` (pause/resume), `ActionBar`, `NoticeBar`, `Breadcrumbs`, `Footer`.

**Buttons:**
- **Primary:** a mint fill with ink text, 52 px tall, radius 999 px (a pill, because round geometry is part of the Atlas language), with an arrow that travels 4 px on hover.
- **Secondary:** a 1 px paper outline.
- **Quiet:** a link with a mint underline that draws in.
- Touch targets are at least 44 × 44 px.

### 11.8 Information-status grammar (Fact vs Guidance, translated)

| Status | Glyph | Colour (on ink / on paper) | Meaning | Component |
|---|---|---|---|---|
| Official fact | ◆ | blue / blue-ink | A data point from an official source, with a date | `Fact` with `StatusStamp` |
| Verify | ▲ | yellow / yellow-ink | Check with the authority: changes every cycle, stale or expiring data, medical scope note | `StatusStamp`, disclaimers |
| Decision point | ● | coral / coral-ink | A choice the family makes (choice filling, accepting a seat) | Route annotations, method steps |
| Next step | → | mint / mint-ink | A useful action (explore, ask, book) | CTAs, progress |
| Guidance | ✎ | paper on ink, or ink on paper, plus author initials | Opinion or advice from a named, accountable author | `GuidanceNote` (medical: FR-MED-03) |
| Illustrative | ◌ | paper at 60% with a dashed border | Prototype or sample data, never shipped to production | `SampleBadge` (lint blocks it in production) |

The glyph and the word always appear together. Colour is never the only carrier of meaning.

---

## 12. Page-by-page design blueprint

### 12.1 Homepage: the Decision Atlas

```
┌─ header: [mark] [CONSULTANCY NAME]   Engineering  Medical  Explore colleges  About  How we help   (Start a conversation) ─┐
│                                                                                                         ║ rail │
│  A DECISION ATLAS FOR INDIAN EDUCATION ─────            ╭──── season ring: Results·Registration·Choice·Rounds·Reporting ─╮
│  Less noise.                                           │      ○ Ask         ● Engineering                       │
│  More direction.            (mint)                     │            ╭───────────╮                               │
│  A path that fits.                                     │   ◎ Colleges  │ YOUR PATH │   ● Medical                │
│  Lead (2 sentences)                                    │            ╰───────────╯                               │
│  I'm exploring [Engineering ▾] and I'm [in Class 12 ▾] → Show my route                                    │
│  (Explore the atlas)   Talk through your options →        caption · ◌ season hand illustrative · ❚❚ Pause motion │
│  ◆ Engineering · Medical · UG choices   ▲ Guidance, never seat guarantees                                   │
├─ §01 REFRAME (ink) ── "Which college?" → "Which signals matter?"  + signal scanner (illustrative brochure) ──┤
├─ §02 CHOOSE A DIRECTION (ink) ── tabs: Engineering | Medical | Still exploring  → route orb + entity line ───┤
├─ atlas search strip ── [search sample colleges…] → 3 atlas cards → Explore colleges ──────────────────────┤
├─ §03 THE METHOD (paper band) ── sticky stamp · coral progress · 4 steps ─────────────────────────────────┤
├─ §04 ACADEMIC GROUNDING (ink) ── academic role (verified) | consultancy role (BM-01) ─────────────────────┤
├─ §05 START A CONVERSATION (ink-soft) ── short form + call / WhatsApp ───────────────────────────────────┤
└─ footer ── routes · contact placeholders · ▲ information-verification note · disclaimer ──────────────────┘
```

#### 12.1.1 Header and navigation
- **Desktop:** the brand mark (3 rising bars plus the `[CONSULTANCY NAME]` wordmark) · Engineering · Medical · Explore colleges · About · How we help · **[Start a conversation]** (mint pill). DM Mono for nav at 13 px, uppercase.
- **Mobile:** the mark, **[Start]** (always visible) and Menu. The menu opens as a full-height ink panel that expands with a `clip-path` circle from the menu button (M-15). Links stagger in. Focus is trapped inside, and Esc closes it.
- **Behaviour:** FR-NAV-01. The header hides on scroll down and shows on scroll up. The current route gets a mint dot. The skip link is the first focusable element.

#### 12.1.2 Hero
- **Purpose:** in the first viewport, *[CONSULTANCY NAME] helps students and parents navigate complex education choices with more clarity and less noise.*
- **Left column (columns 1–6):**
  1. Eyebrow (DM Mono, mint): `A DECISION ATLAS FOR INDIAN EDUCATION`, followed by a line that draws in.
  2. H1 over 3 lines: **Less noise. / More direction. / A path that fits.** "More direction." is set in mint.
  3. Lead paragraph.
  4. **Stage selector** (from v0.2, now the atlas input): native selects styled as inline words. Changing them moves nodes (M-05). Submitting goes to the hub, with the stage passed as a query parameter.
  5. CTAs: **[Explore the atlas]**, which scrolls to §02, and `Talk through your options →`, which goes to /enquiry. Both appear within 300 ms of the headline.
  6. Trust note (DM Mono, small): `◆ Engineering · Medical · Undergraduate choices   ▲ Guidance, never seat guarantees`.
- **Right column (columns 7–12):** the orbit map:
  - Rings and the season ring.
  - Nodes: Engineering ● and Medical ● (coral pulse rings at rest), Colleges ◎, and Ask ○?. These are real `<a>` links in tab order after the CTAs, each with a visible label.
  - The `YOUR PATH` core.
  - Caption: "Routes are possibilities, not promises. Dashed lines become solid only when a step comes from an official source."
  - The **Pause motion** control (`MotionToggle`, `aria-pressed`). It is remembered per visitor in `localStorage`, with a try/catch.
- **Mobile:** the map moves below the CTAs at 88vw, and pointer depth is off.
- **Motion:** M-01, M-02, M-03, M-04, M-05, then M-06 on scroll.

#### 12.1.3 §01 Reframe the question + signal scanner
- **Purpose:** move the visitor from *"Which college?"* to *"Which signals matter?"* and show what that means.
- **Layout:** the left 5 columns hold a sticky label `§01 · REFRAME`, the H2 *"There's rarely a single answer. There are signals."* (a yellow marker draws under "single answer"), and two short paragraphs. The CTA `See the routes →` gets its underline only after paragraph 2.
- **The right 7 columns hold the signal scanner** (it evolves v0.2's "The Read"). It's an **illustrative brochure card**, labelled `◌ ILLUSTRATIVE`, describing no real college. A thin mint scan line passes over it once (M-08). As it passes, each claim gets a status glyph and a route annotation:
  - "State-of-the-art labs" → `● DECISION · ASK WHICH PROGRAMME`
  - "100% placement assistance" → `▲ VERIFY · ASSISTANCE ≠ PLACEMENT`
  - "NBA accredited" → `◆ CHECK · WHICH PROGRAMMES, VALID UNTIL WHEN`
  - "Fees from ₹X" → `▲ VERIFY · OFFICIAL FEE NOTICE`
  Hovering or focusing an annotation highlights its claim, and the reverse works too.
- **Copy rule:** annotations are generic and never imply facts about a real institution.

#### 12.1.4 §02 Choose a direction
- **Purpose:** explore Engineering, Medical or Still exploring without leaving the page.
- **Layout:** ARIA tabs (`role="tablist"`, `aria-selected`, arrow-key navigation) on the left. The **route panel** on the right holds a large route orb (one colour per route: Engineering = blue system, Medical = blue with a yellow verification rim, Still exploring = paper with mint) and an **entity line**. The entity line is the flattened hero line, now showing real nodes:
  - **Engineering:** `● JEE Main → ■ JoSAA/CSAB` · `● KCET → ■ KEA` · `● COMEDK → ■ COMEDK` `[Q-05: final list]`
  - **Medical:** `● NEET-UG → ■ MCC (AIQ · deemed · central)` · `■ State authority (e.g. KEA)`. A yellow scope line comes first: `▲ OFFICIAL PROCESS INFORMATION · NOT MEDICAL ADVICE · CHECK DATES WITH MCC / STATE` (§2.5).
  - **Still exploring:** open-question nodes such as `○ Which subjects energise you?`, `○ Budget and location?`, `○ Which exams are you eligible for?`, leading to "Bring the question. We'll map the next step."
  - Each panel has a 4-item checklist and a CTA (`Explore engineering →`, `Explore medical →`, `Talk it through →`).
- **Motion:** M-09 (the route switch). Medical uses the measured variant.

#### 12.1.5 Atlas search strip
A slim band between §02 and §03. A search field with a signal dot (M-11) filters 3 featured atlas cards, and Enter goes to `/colleges?q=`. Prototype cards carry `◌ ILLUSTRATIVE SAMPLE`. Final link: `Explore colleges →`.

#### 12.1.6 §04 Academic grounding (founder)
- **Purpose:** credibility without a portfolio.
- **Layout:** two columns split by a vertical signal line, with visibly separate roles:
  - **`ACADEMIC ROLE · VERIFIED`** (◆): Professor & Head of Department, CSE (IoT & Cyber Security incl. Blockchain Technology), NCET Bengaluru `[naming subject to Q-02]` · Ph.D., NIT Tiruchirappalli · 20+ years of teaching and research · 60+ AICTE FDPs, workshops and invited sessions · Guest faculty, BITS WILP since 2011. Each item links to evidence.
  - **`CONSULTANCY ROLE`**: `[per BM-01g: what the founder personally does]`.
- **Opening:** an oversized quote mark and statement **only once the founder supplies one** (11.0 #11). Until then a mono label reads `WHY AN EDUCATOR-LED ATLAS`, followed by a positioning line, *"Choose a college the way an educator would."* (D-01).
- **No medical framing.** The founder is never presented as medically qualified, and no medical-advice wording appears here (§2.5).
- **Motion:** M-13. Metrics use mask reveals at their final values.

#### 12.1.7 §03 The method (process and services)
- **Purpose:** explain the consultancy as *orient → sort → move*, with transparent steps.
- **Layout:** a **paper band**. On desktop, a **sticky atlas stamp** sits on the right. On the left are 4 vertical steps, each with a mono number, a title, 2 lines of copy and its status glyph:
  1. `● Orient`: the conversation.
  2. `◆ Sort`: the options map, with sources.
  3. `● Move`: applications and official rounds. `[BM-01b]`
  4. `→ Decide`: offers, documents, reporting. `[BM-01f]`
  Steps for services that BM-01 doesn't confirm are removed. For medical, step 2 appears only after LG-03.
- **Below the steps:** the services ledger (*Offering · Who it's for · What you get · Format · Fee `[Q-03]`*), then "How we're paid" `[BM-01e]`, then 4 FAQ previews.
- **Motion:** M-12. On mobile the stamp moves above the list and isn't sticky.

#### 12.1.8 Trust layer (inside §03 and the footer)
- **Commitments** (each a status-glyph line): *We never promise a seat.* · *We cite every fact.* · *We tell you how we're paid.* · *We tell you when we're not the right fit.* `[owner approves]`
- **Testimonials:** hidden until FR-TRUST-05 is met. No placeholders are ever visible.

#### 12.1.9 §05 Start a conversation
An ink-soft band. A full-width border line draws in, and the H2 *"Bring the question. We'll map the next step."* rises through a mask. The short form (§14.3) sits on the right. Call and WhatsApp are large secondary actions (the WhatsApp toast appears in the prototype only). The primary CTA pulses coral **once** on first view.

#### 12.1.10 Footer
Route links, contact block `[PLACEHOLDER, Q-11]`, a `▲ Information changes every cycle. Always confirm with the official authority or institution.` note, the disclaimer (§14.6), legal links, the motion toggle, and "Content last reviewed [date]".

### 12.2 College detail (`/colleges/[state]/[slug]/`; prototype: `/colleges/sample-engineering-college`)

```
◌ ILLUSTRATIVE SAMPLE  (prototype only — arrives first)
KA · BLR · ENG   (DM Mono call number)                      [atlas glyph: city on India outline]
College Name  (Space Grotesk, clipped-mask reveal)
City, State (rises after) · ◆ Institution type · ◆ Official website ↗
[Ask about this college]  WhatsApp →                         Last reviewed: date
── signal line ──────────────────────────────────────────────────────────────
PAPER BAND, 2×2 panels: Programmes | Admission routes (entity line) | Fees (▲ if expiring) | Recognition
Our notes: GuidanceNotes as ✎ annotations in the margin (medical: none until LG-03)
▲ Questions to verify with the college   (yellow, appears last)
  · Is the programme you want accredited, and until when?   · Where is the official fee notice for this year?
  · Which counselling authority allots this seat type?       · What is included in the fee (hostel, exam, other)?
Disclosure (if commercialRelationship ≠ none) · CTA band whose line routes back to /colleges
```
Motion: M-23. The SEO and indexation rules are unchanged (§14.4).

### 12.3 College discovery (`/colleges/`)
- **Header:** H1 "Explore colleges" and the count. In the prototype, also `◌ ILLUSTRATIVE SAMPLE DATA. Not a live admission database`.
- **Filters:** a search field (focus brightens the border and lights a signal dot), discipline pills (Engineering, Medical, Other UG), city pills, and type. The result count sits in an `aria-live="polite"` region.
- **Results:** atlas cards in a 3-column grid (1 column on mobile), each with a call number, name, city, programme count, routes and a status stamp.
- **Filter change:** cards move by FLIP (M-22). Removed cards fade down and out.
- **Empty state:** the signal icon does one "recalculate" turn, the message reads *"No match in this sample. We may still be able to help."*, and an enquiry CTA carries the filters as context. One-tap "Remove last filter".
- **Without JS:** the full list shows, and the filters are plain links to the stream pages.

### 12.4 Enquiry flow (`/enquiry`)
- **Layout:** a focused page with a header (mark, Back to the atlas, phone `[Q-11]`) and a two-column form on desktop. On mobile it's a single column.
- **Fields:** §14.3. Validation runs on submit. The first error goes to a visible alert region, `aria-invalid` and `aria-describedby` are set, focus moves to the first invalid field, values are kept, and nothing shakes.
- **Success:** the form dissolves, and the confirmation rises: **"Your question is on the map."** It shows the reference ID, next steps and the scope statement (medical: M1 wording). The atlas stamp presses once, and a `Back to the atlas` action follows. In the prototype, the copy says the flow was captured but not sent.
- **No JS or no Turnstile:** FR-ENQ-11 (call, WhatsApp, email).

### 12.5 Route hubs: Engineering (`/engineering`) and Medical (`/medical`)

| | Engineering: "a systems map" | Medical: "measured and careful" |
|---|---|---|
| Opening | Route orb, plus 4 decision cards (Branch, Exam route, College type, Location and budget) arriving from 4 directions | **The yellow scope line appears first**, then the H1 and the M1 scope band (§2.5) |
| Process | Rows (Exam → Result → Registration → Choice filling → Rounds → Reporting) reveal as the signal line crosses them. Each row cites its authority (◆) | A progress line runs through **Context → Counselling → Realism**. "Realism" uses opacity and scale only |
| Guidance | Founder ✎ notes on branch choice | **None until LG-03.** Sourced "Understanding the options" Facts instead |
| Persistent | — | A sticky `▲ Rules and dates change every cycle. Check with MCC or your state authority.` reminder (dismissible for the session, never removed) |
| Exit | The final route line morphs into the "Explore engineering colleges" CTA | CTA: "Ask about the medical process". Scope stated beside it |
| Motion set | `systems`: crisp, 220–450 ms, `--ease-out` | `measured`: 1.3× durations, `--ease-measured`, longer pauses, no directional entrances |

URL note: the owner's spec uses `/engineering` and `/medical`; v0.2 used `/engineering-admissions/` and `/medical-admissions/`. **[REC]:** keep the longer slugs in production for search intent, and redirect the short ones (D-17).

### 12.6 About (`/about`): "a calm academic archive"
Sticky left labels (`PURPOSE`, `PRINCIPLES`, `FOUNDER · ACADEMIC ROLE`, `WHO DOES WHAT [BM-01g]`, `HOW WE'RE PAID [BM-01e]`, `EMPLOYMENT DISCLOSURE [Q-02]`) with content scrolling on the right. Verified metrics use mask reveals. Info cards shift 8 px on hover and show a thin mint edge. The **medical-boundary disclaimer** draws its yellow line before the text appears.

### 12.7 Services (`/services`)
Three service cards (only those BM-01 confirms) laid out as a **connected sequence** on one signal line. When they enter the viewport, a signal travels through them (M-24). Hover or focus reveals a "What happens next →" line. Then the transparent-process steps (sticky stamp), and "How we're paid".

### 12.8 FAQ (`/faq`)
Native `<details>`/`<summary>`. The plus icon rotates 45° into a cross. Height animates through `interpolate-size: allow-keywords` and `::details-content` where supported, and falls back to instant. Multiple items can be open at once. Groups: Scope and trust · Process · Medical scope · Data and privacy.

---

## 13. Motion system and accessibility

### 13.1 Principles

1. **Motion explains a relationship.** Gravity shows relevance. Flattening shows that the map becomes a route. Flooding shows a chosen direction. Progress shows a sequence.
2. **One object changes shape; nothing crossfades.** Rings become the signal line, the core becomes the section index, the orb becomes the next orb, the form becomes the confirmation (from the `motion-effects` principles).
3. **Leave a ghost of the start state.** When a node moves, a faint outline stays at its origin for 300 ms, so the eye can follow it (from `motion-effects`).
4. **Stagger by a beat, never more than 8.** Text lines 80–120 ms, cards 70–100 ms. Anything beyond 8 elements arrives together.
5. **Content never waits for motion.** Text sits in the HTML at its final state. Hidden start states apply only under `.js-motion`, which JS adds after its first frame. CTAs are never delayed more than 300 ms after the primary message, and navigation and form controls are never delayed.
6. **Transforms and opacity only** for anything continuous or scroll-linked. Layout is measured once per resize, never during a tween (from `hyperframes-animation`).
7. **Two temperaments:** `systems` (Engineering, Discovery) is crisp. `measured` (Medical, disclaimers) is slower, with no directional entrances.

### 13.2 Tokens

| Token | Value | Use |
|---|---|---|
| `--t-micro` | 120–180 ms | Hover colour, focus, pills |
| `--t-short` | 220–320 ms | Menus, small state changes |
| `--t-medium` | 420–650 ms | Reveals, route switch parts |
| `--t-expressive` | 700–1100 ms | Hero headline, map assembly |
| `--t-story` | 1200–1800 ms | Total hero choreography (cap) |
| `--ease-out` | `cubic-bezier(.22,.8,.2,1)` | **Primary** (owner spec): entrances |
| `--ease-in-out` | `cubic-bezier(.65,0,.35,1)` | Route transitions, morphs |
| `--ease-organic` | `cubic-bezier(.34,1.36,.64,1)` | Blobs and nodes only (a slight overshoot that "settles") |
| `--ease-measured` | `cubic-bezier(.4,.0,.2,1)` and durations × 1.3 | Medical and disclaimers |
| `linear` | — | Progress tracks and travelling highlights only |

### 13.3 Motion inventory

E = essential (it communicates state), D = decorative. **Reduced motion** values come from the owner's reduced-motion mapping, extended.

| ID | Element | Trigger | Effect | Timing | E/D | Reduced motion |
|---|---|---|---|---|---|---|
| M-01 | Hero load choreography | First frame after DOMContentLoaded; doesn't wait for fonts beyond 300 ms | Header drops 12 px and fades in. The 3 brand bars rise (70 ms stagger). The eyebrow line draws 0 → 100% (420 ms). H1 lines rise through masks (110 ms stagger, `--ease-out`). The mint emphasis scales .88 → 1. CTAs follow the last line by 180 ms | ≤ 1.8 s total. CTAs interactive from 0 ms | D | Everything is visible immediately |
| M-02 | Atlas assembly | Part of M-01, starting at 300 ms | The map fades in and rotates −23° → −15°. Rings draw with `stroke-dashoffset`. Nodes arrive one by one (90 ms offsets, `--ease-organic`). The core arrives last (scale .76 → 1) | ~1.4 s | D | Static map at its final state |
| M-03 | Atlas idle | After M-02, only while the hero is in view and motion isn't paused | The map floats 6–12 px over 8 s. Ring border radii morph every 7 s. Nodes drift ±6° around their home angle at different speeds. They are links, so they never travel far from where a visitor expects them. A signal highlight travels the season ring every 5 s | Continuous, **pausable** | D | Off (static) |
| M-04 | Pointer depth | `pointermove` on `(hover: hover)` devices | Layers shift 8–14 px opposite the cursor (rings 4 px, nodes 10 px, core 14 px). The core tilts ≤ 3°. Node hover or focus scales it 1.12× and brightens its lines | Smoothed per frame (lerp 0.12) | D | Off. Hover and focus still brighten |
| M-05 | **Stage gravity** *(new)* | Change on the stage selector | Relevant nodes ease ≤ 24 px toward the core, and irrelevant nodes fade to .35. A ghost outline stays at each node's origin for 300 ms. The season hand moves to the phase that matches the stage (illustrative) | 500 ms `--ease-organic` | E (relevance); D (movement) | Opacity change only |
| M-06 | **Hero flatten** | Scroll through the hero (progress 0 → 1 over the hero's height) | The headline translates at 0.76× scroll speed. The map scales 1 → .76 and moves right 8vw. The rings' vertical radius compresses toward 0, so they **flatten into the signal line**. The core shrinks into the `§01` index marker. Nodes dissolve in reverse order. The §01 heading enters from the line | Scroll-linked (rAF), values clamped | D | No parallax. The map stays static, and the line is drawn |
| M-07 | §01 reveal | IntersectionObserver at 20% | The label slides in from the left edge (24 px). The heading settles 20 px. The **yellow marker draws** under "single answer" (420 ms). Body blocks follow (120 ms). The CTA underline extends after paragraph 2 | ~1 s | D | Static, with the marker drawn |
| M-08 | **Signal scanner** | IO at 40%, once | A mint scan line passes top → bottom over the illustrative brochure (900 ms, linear). As it crosses each claim, that claim's glyph pops (scale .6 → 1) and its annotation draws a leader line. Annotation ↔ claim link on hover or focus | ~1.6 s | E (link); D (scan) | Annotations shown. The link still works |
| M-09 | **Route switch** | Tab activation (click, Enter, arrow keys) | (1) The current orb compresses horizontally (scaleX .6). (2) The label dims to .35. (3) Dots slide along the entity line. (4) The new route colour floods the line (a `linear` gradient sweep). (5) The new orb expands from the midpoint with a radius morph. (6) Heading lines reveal. (7) Checklist items arrive with an 80 ms stagger. (8) The CTA arrow travels 8 px once | 650–850 ms (Medical: 850 ms, with the yellow scope line drawn first) | E (the state change); D (the choreography) | The panel swaps with a 150 ms opacity change |
| M-10 | Entity line hover | Hover or focus on an entity node | The node scales 1.08×, its connected segment turns solid for as long as hover lasts, and the annotation appears | 180 ms | E | Instant |
| M-11 | Search focus and results | Focus, then input (debounced 120 ms) | The border brightens and the signal dot lights. Results rise 12 px (70 ms stagger, ≤ 8) | 260 ms | E | Instant |
| M-12 | **Method progress** | Scroll through §03 | The coral progress line grows from step 1 to step 4. A marker fills as its step's heading crosses the focus band (40–60% of the viewport). The stamp scales .86 → 1 by the midpoint and rotates up to 10°. The stamp label turns coral at the last step | Scroll-linked | E (the current step); D (the stamp) | Static steps, all filled, no rotation |
| M-13 | Academic grounding | IO | A metadata line draws left to right. Role columns rise with a 120 ms offset. Metrics appear through a mask at their **final** value (700 ms) | ~1 s | D | Static |
| M-14 | Conversation band | IO, once | A border line extends across the viewport. The headline rises through a mask. The primary CTA pulses coral **once** | 900 ms | D | Static, no pulse |
| M-15 | Mobile menu | Toggle | The panel expands as a `clip-path` circle from the button. Links stagger (40 ms, ≤ 8) | 320 ms open, 220 ms close | E | Instant |
| M-16 | Scroll rail | Scroll | The segment fill grows (linear). The section label crossfades | Per frame | E | Static current-section label |
| M-17 | Links and buttons | Hover or focus-visible | The mint underline draws. The arrow travels 4 px. Primary button: the fill brightens 6% | 180 ms | E (focus); D | Instant |
| M-18 | Route transitions | Same-origin navigation | Cross-document View Transitions: `view-transition-name: signal-line` persists the line. An atlas node clicked on Home morphs into the hub's route orb | 300–400 ms | D, **P1** | Default navigation |
| M-19 | About | IO | Sticky labels. Metrics mask in. The 8 px card shift and mint edge on hover. The medical-boundary disclaimer's yellow line draws **before** its text | — | D | Static |
| M-20 | Engineering hub | IO and scroll | The 4 decision cards enter from left, right, bottom and top (≤ 24 px each). Rings expand on hover. Process rows reveal as the signal line crosses them. The final route line morphs into the CTA | `systems` | D | Static |
| M-21 | Medical hub | IO and scroll | The yellow scope line comes first. The Context → Counselling → Realism progress line. The Realism card uses opacity and scale only. Nothing flashes or uses alert styling | `measured` | E (scope first); D | Static, with scope first in DOM order |
| M-22 | Discovery FLIP | Filter or search change | First / Last / Invert / Play on the remaining cards (transform only). Removed cards fade down 8 px and out (160 ms). The count updates through a live region. The empty-state icon does one 180° "recalculate" turn | 280 ms, stagger ≤ 8 | E | Instant re-render. Count announced |
| M-23 | College detail | Load and IO | The ◌ sample badge appears first. The title reveals through a clipped mask. The location rises after 120 ms. The 2×2 panels stagger. The ▲ verification questions appear **last**. The CTA line routes back to discovery | ~1.2 s | D | Static |
| M-24 | Services sequence | IO | A signal dot travels the line through the 3 cards. Hover or focus reveals the "what happens next" line | 900 ms | D | Static, with the lines visible |
| M-25 | Enquiry form | Load, focus, submit | Fields stagger (2 columns on desktop, one at a time on mobile, ≤ 8, the rest together). Focus gives one mint pulse on the border. Errors show a coral line plus text (never a shake). Success: the form dissolves (opacity and scale .98) while the confirmation rises, then the stamp presses | 120–600 ms | E | Instant states. Focus moves to the confirmation heading |
| M-26 | FAQ | Toggle | The icon rotates 45°. Height animates where supported | 220 ms | E | Instant |
| M-28 | **Pinned journey** (OD-08) | Scroll through §03 on desktop ≥ 1240 px | §03 pins. The four steps travel sideways; scroll distance equals travel distance, so the page scrolls at native speed. The coral progress line grows left to right, each step's marker fills as it crosses the focus band, and the stamp presses (M-27) at the end. Below 1240 px this falls back to M-12 | Scroll-linked, 300 ms scrub trail | E (current step); D (travel) | No pin. Vertical list, all steps filled (as M-12) |
| M-27 | Atlas stamp press | Moments of clarity (end of the method section, confirmation) | Scale 1.08 → 1, rotation settles from −6° | 420 ms `--ease-organic` | D | Static |

**Excluded on purpose:** WebGL or canvas (until a performance review proves a benefit), audio, cursor followers, marquee rails, count-through numbers, auto-carousels, smooth-scroll libraries, and pinned scroll-jacking other than M-28 (OD-08).

#### 13.3.1 Delivery tiers [REC]

| Tier | Items | Rule |
|---|---|---|
| **T1: signature** (Phase 1 prototype) | M-01, M-02, **M-04** (hero map depth), **M-05**, **M-06**, **M-08**, **M-09** (pathway switching), **M-12** (scroll-progress method), **M-28** (pinned journey, OD-08), M-23 | These cover the three signature interactions in the owner's acceptance criteria. Each must also pass §13.4 and the lab budget |
| **T2: essential feedback** (P0) | M-10, M-11, M-15, M-16, M-17, M-22, M-25, M-26 | They communicate state. Reduced-motion versions are mandatory |
| **T3: conditional** | M-03 (idle, behind the pause control), M-07, M-13, M-14, M-19, M-20, M-21 (only its decorative parts; scope-first ordering is E), M-24, M-27 | Ship **only if** lab budgets and the mobile frame-rate check pass. If they fail, cut them |
| **T4: later** (P1) | M-18 | After launch |

### 13.4 Accessibility and motion requirements (all P0)

- **`prefers-reduced-motion: reduce`:** the owner's mapping applies. The map is static, the headline appears immediately, cards appear together, the route switch is a short opacity swap, there's no parallax or cursor depth, progress is static, and form success shows the panel immediately.
- **Pause control [REQ, D-18]:** M-03, and any motion lasting more than 5 s, stops with the visible `MotionToggle` (WCAG 2.2.2). It defaults to paused under reduced motion. Idle motion also stops when the hero is off-screen or the tab is hidden.
- **No essential information exists only in motion**, and all content stays in normal document flow at its final state. If JS fails, nothing stays hidden.
- **Keyboard:** atlas nodes are real links in a logical order. Tabs follow the ARIA tab pattern. Everything that reacts to hover also reacts to focus. Focus is visible (2 px mint outline on ink, 2 px ink outline on paper) and never hidden by the sticky header or action bar (WCAG 2.4.11). Targets are at least 44 px.
- **Screen readers:** the map SVG is `aria-hidden`, and the node links carry the meaning. A visually hidden description explains the atlas. Split headlines keep the full sentence as their accessible name. Live regions cover result counts, form errors and confirmation.
- **Colour:** never the only signal. Glyph plus word (§11.8).
- **No shaking or flashing** as feedback. Nothing flashes more than 3 times a second.
- **Mobile:** pointer depth is off. The sticky stamp becomes in-flow. Horizontal transforms are capped at 16 px, and sections use `overflow-x: clip`.
- **Low-end devices or Save-Data:** D-class motion is skipped when `saveData`, `hardwareConcurrency ≤ 4` or `deviceMemory ≤ 4`.
- **Client-side routing (prototype only, if used):** after a route change, focus moves to the new route's `<h1>` and the document title updates.

### 13.5 Animation architecture [OWNER DECISION OD-08]

- **Engine:** GSAP 3.15 (`gsap` from npm, bundled by Astro, no CDN): core, ScrollTrigger, SplitText, CustomEase and DrawSVG (Flip when M-22 is built). GSAP drives reveals, split headlines, every scroll-linked move (M-06, M-12, M-16, M-28, signal lines), the scanner timeline (M-08) and SVG drawing. Pieces that already met MOTION.md exactly stay native: the page-load intro (M-01, M-02) in CSS, the route switch (M-09) in Web Animations, and micro states (hover, focus, pills) as CSS transitions.
- **Easing:** the four MOTION.md curves are registered once with CustomEase (`atlas-out`, `atlas-move`, `atlas-organic`, `atlas-measured`) and are the only eases used, plus `none` for scrubbed and linear moves.
- **Structure:** one shared runtime (`src/scripts/motion.js`) owns the pause state, reduced motion, device class and the GSAP setup. Each choreography lives in `gsap.matchMedia()` contexts keyed on `(prefers-reduced-motion: no-preference)` and, for M-28, `(min-width: 1240px)`, so every effect reverts cleanly when a condition stops matching.
- **Scroll:** ScrollTrigger replaces the hand-written scroll loop. Scrubbed moves use a 300 ms trail; reveals start at `top 80%` and play once. No smooth-scroll (ScrollSmoother, Lenis) and no scroll normalisation.
- **Text:** SplitText splits headlines into masked lines only, keeps the full sentence as the accessible name, and re-splits on resize.
- **Content never waits:** hidden start states apply only under `.motion`; without JS, or with reduced motion, everything is in its final state.
- **Not adopted:** Framer Motion, Lenis or ScrollSmoother, Lottie, Three.js, MorphSVG (border-radius morphs suffice) and audio.

### 13.6 Which skill guides which part of the work

| Work | Skill | How |
|---|---|---|
| Lock tokens (§11.3, §13.2), "never" rules (§11.2) and timing into `brand.md` and `MOTION.md` | `brand-intake` | Phase 1, step 1. The owner's Decision Atlas spec and this section are the inputs |
| Brief each T1 item before building | `motion-brief-writer` | One brief per M-ID: start, change, hold and end states, reduced-motion state, no invented data |
| Choreography references | `motion-effects` recipes: **04 Tabs → panels** (M-09 stretch and flood), **02 Search → results** (M-11), **09 Masked type** (M-01, M-13), **15 Flowing paths** (M-24 signal travel, M-06 line), **13 Perspective shift** (M-04 depth layers), **14 Glass focus** (the M-08 scanner highlight) | Translated from 8-second loops into single-play, interaction-driven UI |
| Easing, stagger and transform-performance rules | `hyperframes-animation` (gsap-easing-and-stagger and transforms-and-perf adapters, read as principles) | Applies to the native implementation too |
| A shareable motion reel of the prototype (optional) | `brag` / `launch-video` | After prototype approval |

**Motion study:** `design/decision-atlas-motion-study.html` is a single-file, dependency-free study of M-01 to M-06, M-08, M-09 and M-12. It's a design exploration for review, not the website.

---

## 14. SEO and conversion strategy

### 14.1 Homepage messaging

**Headline directions** (choose one at review. ⚠ marks a claim that must be verified or approved):

| # | H1 | Notes |
|---|---|---|
| **E (owner input, recommended for the hero H1)** | **Less noise. More direction. A path that fits.** | From the Decision Atlas spec. No outcome claim, and it works with the atlas visual |
| A (recommended as the positioning line in §04) | **Choose a college the way an educator would.** | Captures the positioning, makes no outcome claim, and works across streams. |
| B | Every college looks good in a brochure. We help you read past it. | Strong, but better suited to the section 12.1.3 H2. |
| C | Twenty years inside Indian higher education. Now on your side of the admission table. | ⚠ "20+ years" is verified (self-published). The "other side of the table" framing needs R-01 clarity. |
| D | Admission decisions, with a professor in your corner. | Warm and parent-friendly. Slightly less distinctive. |

**Hero lead (draft):**
> *[CONSULTANCY NAME] helps students and parents across India make sense of engineering, medical and other admissions: which options are realistic, how each process works, and what a college is really like beyond its brochure. Led by Dr. Lohith J.J., Professor and Head of Department with over 20 years in higher education.* ⚠ `[employer naming pending Q-02/R-01]` `["across India" pending Q-05]` `[the verbs must match the BM-01 services]`. "Make sense of… medical admissions" is M1-compatible. The lead must not suggest the founder gives specialist medical advice (§2.5).

**Primary CTA:** **Book a consultation** (if the first call is free, show "Book a free consultation" ⚠ Q-03).
**Secondary:** `WhatsApp us →` · stage selector `Show my pathway →`.

**Banned phrases [REQ, enforced by FR-TRUST-08]:**
- **Always banned:** guaranteed or assured admission or seat, confirmed seat, seat booking, 100% success, donation, government approved, official partner of… (unless evidenced and approved), limited seats left, top or best consultancy (and any other unsupported superlative), and any count of students helped or any success rate until it's evidenced.
- **Banned until BM-01 confirms they're true:** independent, unbiased, no commissions, not an agent of, not affiliated with.
- **"Direct admission" [REC]:** avoid the phrase even if BM-01c is offered, because it implies bypassing the official process. Use the route's official name instead (for example, "management quota as published by the institution"). This is the owner's call: D-14.

### 14.2 CTA ladder by intent

| Intent | Typical visitor | CTA | Placement |
|---|---|---|---|
| Low: exploring | Student browsing guides or courses | `Show my pathway →`, `Read the guide`, P1: "Get round alerts" (email opt-in) | Inline, end of guides |
| Medium: evaluating | Viewing a college or comparing | `Ask about this college` (contextual form), `WhatsApp us` (prefilled with page context) | College masthead, sticky mobile bar, end-of-page band |
| High: ready | Parent on Services or About | `Book a consultation`, `Call now` | Header, conversion band, mobile action bar |

**Mobile-first conversion:** the persistent action bar (WhatsApp, Call, Enquire). Forms use `inputmode="tel"`, `autocomplete` attributes, a single column, and native selects. Step 1 has at most 6 inputs. The phone field accepts a +91 prefix or 10 digits. Nothing important sits only in hover states. Each page's OG image is designed for WhatsApp previews (1200×630, the headline readable at small size).

### 14.3 Enquiry fields (minimum necessary)

| Field | Required | Why |
|---|---|---|
| Name | Yes | Address the family |
| Phone (+ "this is my WhatsApp") | Yes | The primary contact channel |
| I am a: student / parent or guardian / other | Yes | Tailors the first call |
| Student: "I am 18 or older" yes / no | Yes, if a student | Possible minor (FR-PRIV-05) |
| Parent/guardian name and phone | Yes, if the student is under 18 | The parent or guardian gives consent. The verification method is set by counsel (LG-05) |
| Pathway: Engineering / Medical / Still exploring / Other undergraduate study | Yes | Routing (owner's Decision Atlas options) |
| Stage: Class 11 / Class 12 / results out / counselling ongoing / graduate (PG) | Yes | Urgency triage |
| Consent checkbox (unticked) | Yes | DPDP (FR-PRIV-01) |
| Email | **Optional** (step 2) [OWNER DECISION OD-05] | Sending the options map. Kept optional for data minimisation (§19.5) and because Indian families mostly use phone and WhatsApp |
| Exam and score/rank | Optional (step 2) | Preparing for the call. **Sensitive: never put it in URLs or analytics** |
| Preferred colleges/cities, budget band, best time, message | Optional (step 2) | |
| Hidden: page, college/course slug, CTA id, UTM, consent-text version, timestamp | Auto | Attribution and audit |

### 14.4 SEO page architecture and indexation

| Cluster | URL pattern | Example target intent | Phase | Indexation rule |
|---|---|---|---|---|
| Stream hubs | `/engineering-admissions/`, `/medical-admissions/` | "engineering admission guidance Karnataka/India" | P0 | Index |
| College pages | `/colleges/[state]/[slug]/` | "[college] admission process", "[college] fees" | P0 | **Index only if:** ≥1 programme with a route, an official website fact, unique content, and ≤50% stale facts. Unique content means ≥1 GuidanceNote. For medical records while LG-03 is closed, it means a sourced, college-specific admission-route summary instead, because medical GuidanceNotes are blocked (FR-MED-03). Otherwise `noindex,follow` |
| College index | `/colleges/` (+ `/colleges/[state]/` P1) | "engineering colleges Bengaluru list" | P0/P1 | Index the base and state pages. **Filter query URLs get canonical → base and `noindex`** |
| Course pages | `/courses/[slug]/` | "B.E. AI & ML scope", "which colleges offer…" | P1 | Index when ≥3 indexed colleges are linked |
| Guides | `/guides/[slug]/` | "KCET vs COMEDK", "NEET counselling AIQ vs state quota", "how to evaluate an engineering college" | P0 (3 cornerstone, Q-09) → P1 | Index. Shows reviewedOn |
| Location pages | `/locations/[city]/` | "admission consultant in Bengaluru" | P2 | Only with ≥10 indexed colleges and unique local content (avoid doorway pages) |
| Utility | `/enquire/*`, `/thank-you` | — | P0 | `noindex` |

**Internal linking:** hubs → featured colleges, courses and guides. College → its courses, related colleges, and the matching hub and guides. Guides → hubs and the colleges they mention. Breadcrumbs everywhere. Footer links to hubs and the index only, not every college.

### 14.5 Metadata and structured data

- **Title templates:** `[College] — Admissions, Programmes & Fees ([Year]) | [Brand]`. Only include the year when the fee fact for that year is fresh. Hub: `Engineering Admission Guidance in India | [Brand]`.
- **Meta descriptions** are written by hand for hubs and guides. College pages use a template built from facts, with no keyword stuffing.
- **Canonical URLs** on every page. A trailing-slash policy is set. The XML sitemap lists indexable URLs only, with `lastmod` taken from `lastReviewedOn`.
- **JSON-LD:**
  - Site-wide: `ProfessionalService` (the consultancy: name, address, phone, areaServed `[Q-05]`, `founder` → `Person`) and `WebSite`.
  - About: `Person` (Dr. Lohith J.J.: jobTitle, alumniOf, `sameAs` = ORCID, Google Scholar, LinkedIn, drlohithjj.in).
  - Breadcrumbs: `BreadcrumbList`.
  - College pages: `CollegeOrUniversity` describing *the college* (name, address, `url` and `sameAs` = official site). **Don't** mark it up as our own organisation.
  - Guides: `Article` with `author` → Person and `dateModified`.
  - FAQ: `FAQPage` markup can be included, but Google currently limits FAQ rich results to authoritative government and health sites, so expect no rich result.
  - **Avoid:** `Course` (we don't provide the course), and `Review`/`AggregateRating` (self-serving and not eligible, and we have no verified reviews).
- **Open Graph and Twitter:** per-page OG images generated at build time from the masthead design (title plus call number on paper).

### 14.6 Disclosures and disclaimers (draft, needs legal review)

> **Footer disclaimer (every page). Base text, accurate whatever the BM-01 answers:** *[CONSULTANCY NAME] provides admission guidance `[service description per BM-01]`. Admissions and seat allotments are made only by the institutions and official authorities, through their published processes. We do not and cannot guarantee admission, a seat, a rank outcome or a fee. College information on this site is collected from official public sources on the dates shown and may change. Please confirm it with the institution before making any decision or payment.*
>
> **Relationship sentence: choose one variant once BM-01e/d is answered [UNRESOLVED]:**
> - *Variant A (only if the owner confirms in writing that no payment or benefit is received from any institution):* "We do not receive payments from colleges or universities. We are not an agent of any institution or counselling authority."
> - *Variant B (if any payment, referral fee or benefit exists):* "We may receive [type of payment] from some institutions. Where we do, we say so on that institution's page and before you engage our services. See How we're paid."
> - Until BM-01 is answered, the draft site shows **no relationship sentence at all.**

> **Near fees:** *Fees shown are as published by [source] for [academic year], verified on [date]. Fees can change and may exclude hostel, exam and other charges. Never pay fees to any individual. Pay only through the institution's official channels.*

> **Guidance notes:** *Our professional opinion. Not an official statement by the institution.*

> **Employment disclosure** `[Q-02/R-01: wording depends on the employer's policy and permission]`: *Dr. Lohith J.J. is a serving faculty member at [institution]. [CONSULTANCY NAME] is `[relationship to that institution, per Q-02]`. Where we discuss [institution], we say so.*

> **Medical scope (medical pages, until LG-03 passes):** *On medical admissions we provide information about the official process, drawn from official sources `[and procedural help, if BM-01b covers medical]`. We do not currently offer personalised medical-college recommendations.*

### 14.7 Analytics events

Tool recommendation [REC, Q-12]: **Plausible** (cookieless, so no consent banner is needed for analytics, and it supports custom events and goals). The alternative is GA4 with Consent Mode and a banner.

| Event | Properties | Goal? |
|---|---|---|
| `cta_click` | `cta_id`, `location` (header/hero/band/…), `page_type` | — |
| `stage_selector_submit` | `stream`, `stage` | Micro |
| `contact_click` | `channel` (call/whatsapp/email), `page_type` | **Conversion** |
| `enquiry_start` | `form` (short/full), `context_type` (none/college/course/filters) | — |
| `enquiry_step_complete` | `step` | — |
| `enquiry_submit_success` | `stream`, `stage`, `context_type` | **Primary conversion** |
| `enquiry_submit_error` | `reason` (validation/turnstile/server) | Monitor |
| `discovery_search` | `has_results` (bool). **Never the query text if it might contain personal data**: store only its length bucket | — |
| `discovery_filter` | `facet`, `value` | — |
| `discovery_zero_results` | `facets_active` | Content-gap signal |
| `source_link_click` | `source_kind` | Trust signal |
| `college_view` | `slug`, `indexable` | — |

**Funnel dashboards:** Landing → engaged (scroll ≥50% or an interaction) → `enquiry_start` → `enquiry_submit_success`, broken down by `page_type` and `utm_source`. Offline: lead store status → consultation held. This is joined by reference ID manually in the sheet, which is acceptable at this volume.

### 14.8 Content administration and freshness

See §10.4 and §10.5. In addition: guides and hubs carry `reviewedOn` and are reviewed every 180 days and before each counselling season. Notices expire automatically. A pre-launch **claims register** (FR-TRUST-03) is kept as a living document.

---

## 15. Recommended technical architecture

### 15.1 Summary

| Concern | Recommendation | Why |
|---|---|---|
| Framework | **Astro** (current stable), TypeScript, **static output** | Content-first, ships zero JS by default, islands for interactivity, and typed content collections with schema validation. It suits an editorial marketing site with curated data. |
| Styling | Hand-authored CSS with custom-property tokens, cascade layers, container queries, scoped component styles. **No Tailwind** [REC] | The bespoke editorial system needs fine typographic control. Tokens come straight from `MOTION.md`. Decision D-06. |
| UI framework for islands | **None (vanilla TS)** at launch | Discovery filtering over fewer than 1,000 records and a 2-step form don't need React or Preact. Revisit if compare or map views arrive (P2). |
| Animation | Native-first: CSS, IntersectionObserver, one rAF loop, WAAPI FLIP, SVG. No library unless the §13.5 gate is met | §13.5 |
| Content | Markdown/MDX + YAML in Astro content collections, validated by Zod schemas | FR-ADMIN-01. Git is the audit trail. |
| Discovery search | A build-time JSON index (fields: name, aliases, city, state, type, programmes, routes) plus client-side filtering | Instant results with no server. ≤60 KB gzipped for ~500 records. Pagefind for guide full-text search at P1. |
| Enquiries | **One serverless function** (`/api/enquire`). The lead store is the primary channel and email is the secondary. There's no queue and no database. | §15.5 |
| Freshness | A daily scheduled build with a 48-hour lookahead, plus a monitor every 6 hours | §10.4 |
| Field performance data | Cloudflare Web Analytics, used only for real-user CWV (cookieless) [REC, D-16] | §16 |
| Hosting | **Cloudflare Pages** (static + Pages Functions) [REC]; alternatives: Netlify, Vercel | A free tier fits, with Indian edge locations, native Turnstile, and rate limiting on the same platform. |
| CMS | **None at launch.** Git-based **Sveltia CMS** (or Decap) at P1 | It edits the same files. No database and no vendor lock-in. |
| Booking | P1: Cal.com embed **or** Google Calendar appointment schedule | It doesn't need to be custom. |
| Analytics | Plausible (cookieless) | §14.7 |

### 15.2 What needs a backend, and what doesn't

| Feature | Static | Lightweight managed service | Custom backend |
|---|---|---|---|
| All pages, college/course data, discovery filtering | ✔ | | |
| Enquiry submission, spam check, notification | | ✔ (one function + email API + sheet) | |
| Slot booking (P1) | | ✔ (Cal.com / Google) | |
| Content editing UI (P1) | | ✔ (Git-based CMS + GitHub OAuth) | |
| Payments (P2) | | ✔ (Razorpay checkout link/button) | |
| Student accounts, document upload, CRM pipelines | | | ✘ Not planned. Re-evaluate only on validated demand |

### 15.3 Responsive approach

Mobile-first CSS. Breakpoints by content: 480, 768, 1024, 1280 and 1440 px. Container queries for components such as `CatalogueCard` and `LedgerTable`. Fluid type via `clamp()`. Tested from 320 px to 1920 px. No horizontal scroll at any width.

### 15.4 Component architecture

```
src/
  styles/        tokens.css (from MOTION.md) · base.css · layers: reset, tokens, base, components, utilities
  components/
    primitives/  Stamp, Fact, GuidanceNote, RedPenMark, MarginLine, SectionIndex, CTA, Breadcrumbs
    patterns/    CatalogueCard, LedgerTable, StageSelector, PathwaySwitch, SheetStack, FilterBar, EnquiryForm, Disclosure, NoticeBar, ActionBar
    sections/    home/* (Hero, TheRead, Pathways, DiscoveryTeaser, Founder, Process, Trust, Convert)
  layouts/       Base, Focused (enquiry), Article
  content/       colleges/*.yaml · courses/*.md · guides/*.mdx · sources.yaml · notices.yaml · faq.yaml
  content.config.ts   (Zod schemas incl. Fact<T>, freshness helpers)
  lib/           freshness.ts · seo.ts (JSON-LD builders) · analytics.ts
  motion/        register-*.ts (native: atlas, flatten, route switch, method, FLIP)
functions/api/enquire.ts   (Cloudflare Pages Function)
```

`Fact` and `GuidanceNote` are the *only* components allowed to render college data. A lint rule or code review enforces this.

### 15.5 Enquiry handling

#### 15.5.1 Client flow, including the fallbacks

| Situation | What happens |
|---|---|
| JS on, Turnstile loads | The widget runs in managed mode and fills in `cf-turnstile-response`. Submit is enabled. JS sends the form with `fetch`. On success, the form morphs into the confirmation (M-16). |
| JS on, `fetch` fails (network error or timeout) | The form re-submits as a native POST carrying the same token and idempotency key. The server responds with a 303 redirect to `/enquire/thank-you/?ref=…`. The ref carries no personal data. |
| JS on, Turnstile fails to load, errors or times out (10 s) | Submit stays disabled. A notice offers call, WhatsApp and email. The typed values stay in the fields. `enquiry_submit_error{reason: turnstile_unavailable}` is logged. |
| JS off | The fields render, submit is disabled in the HTML, and the notice is shown statically. No request is ever sent without a token. |
| The server rejects the token | JSON error, or a server-rendered page for native POSTs. **Nothing is stored.** The message offers a retry and the alternatives. |

**Why no-JS submission isn't accepted [REC, D-13]:** Turnstile is the spam control, and it needs JS. Accepting no-JS posts would mean either letting unverified submissions in or building a second verification system. Genuine no-JS visitors are rare, and the call, WhatsApp and email alternatives cover them fully.

#### 15.5.2 Server flow

```
POST /api/enquire (Pages Function)
   1. Verify Turnstile token (server-side siteverify). Fail → reject, store nothing.
   2. Honeypot must be empty. Rate limit ≤ 5 / IP / hour (Cloudflare rate-limiting binding).
   3. Validate + normalise (Zod; phone → E.164). Reference ID = derived from the client idempotency key.
   4. PRIMARY — append to lead store (Google Sheet via Apps Script web app with shared secret, or CRM per Q-14).
        · Apps Script de-duplicates on idempotency key (returns the existing row instead of adding one).
        · 2 attempts, back-off 0.5 s then 1.5 s; overall time budget 8 s.
   5. SECONDARY — email notification to the owner via transactional email API (e.g. Resend/Postmark),
        with all fields; subject carries the reference ID. Sent in parallel with step 4; 2 attempts.
   6. Outcome:
        both OK                 → 200 "Received" (or 303 to thank-you)
        primary OK, email fail  → 200; Apps Script hourly digest re-notifies (see 15.5.3); alert logged
        primary fail, email OK  → 200; email subject prefixed "[NOT IN SHEET]"; alert logged; reconciled manually
        both fail               → 503 to the user: "We couldn't save this. Please try again, or call/WhatsApp us."
                                  Form data stays in the browser fields; retry re-uses the same idempotency key.
   7. Log one structured line per submission: reference ID, outcome per channel, latency. **No personal data in logs.**
```

#### 15.5.3 Alerting, duplicates and recovery

| Concern | Mechanism |
|---|---|
| **Primary channel** | The lead store, which is the owner's working list (FR-ADMIN-04). |
| **Secondary channel** | The email notification. Separately, an **hourly Apps Script digest** emails any new rows from the past hour. That means a lead stored in the sheet still reaches the owner even if the transactional email service is down. Because the digest goes through Google's mail rather than the email API, it doesn't share a single point of failure with it. |
| **Failure alerting** | Any channel failure triggers an alert through the *other* channel. If email fails, Apps Script writes to an `Alerts` tab and emails through Gmail. If the sheet fails, the email carries the "[NOT IN SHEET]" prefix. Also: a daily synthetic test enquiry, marked `test=true`, runs through both channels, and a missing row or email alerts the developer. Uptime monitoring covers `/api/enquire?health=1`, which checks configuration only. |
| **Retries** | Server: 2 attempts per channel within an 8-second budget. Client: retry is user-initiated only, never automatic resubmission, and uses the same idempotency key. |
| **Duplicates** | The idempotency key stops double-submits and retries from creating a second row. The same phone number within 24 hours is **flagged** "possible duplicate" in the sheet and never dropped. |
| **Recovery of failed deliveries** | Partial failures: the owner copies "[NOT IN SHEET]" emails into the sheet within 1 working day, from a checklist in the weekly report. Total failures aren't stored anywhere by design, because no personal data is logged. The user was told and given alternatives, so nothing is lost silently. |
| **Why no durable queue** | At the expected volume of tens of enquiries a day, two independent channels plus honest failure messages meet the target. A queue (such as Cloudflare Queues, which needs a paid Workers plan) is justified only if measured both-channel failures exceed 0.5% in a month. That's the trigger to revisit (R-16). |

**Guarantees (NFR-REL-01):**
1. **No silent loss:** 100% of submissions acknowledged as "Received" exist in at least one channel. This is verified by the daily synthetic test and a monthly log reconciliation.
2. **Delivery rate:** ≥ 99.5% of valid submissions get a "Received" outcome on first attempt, measured monthly from the function logs.
3. **Reconciliation:** partial failures are resolved within 1 working day.

The user can get an optional confirmation email at P1, only if they gave an email address. WhatsApp Business API notifications are P2.

### 15.6 Admin requirements

- P0: the owner edits through PRs, with developer help. The lead store is a Google Sheet owned by the consultancy's account, with filtered views by status.
- P1: CMS UI with GitHub login, editorial workflow (draft, then review, then publish), and media uploads limited to own photography.
- Roles: Owner (approver), Editor/Researcher, Developer. There's no admin UI on the public site and no login there.

### 15.7 Performance (lab budgets enforced in CI; field targets in §16)

- Static HTML from the CDN. Hero images use AVIF/WebP via Astro `<Image>` with `srcset`, the LCP image gets `fetchpriority="high"`, and everything else is lazy-loaded.
- Fonts: 3 families, subset, ≤ 120 KB total WOFF2 on first load (with preload only for the two critical files).
- JS budget (re-baselined by OD-08): Home ≤ 80 KB gzipped total, every other page ≤ 60 KB, GSAP included. TBT ≤ 200 ms and the performance score gates are unchanged.
- Third-party code: Turnstile loads only on pages with a form, on interaction. No chat widgets.

### 15.8 Security and privacy

- Strict CSP (self, plus challenges.cloudflare.com, plus the analytics and RUM domains), HSTS, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` locked down, and `X-Content-Type-Options`.
- Secrets live only in platform environment variables. No PII in URLs, logs or analytics.
- Privacy is designed against the DPDP Act 2023 and DPDP Rules 2025: purpose-limited collection, an itemised notice, consent captured with versioned text, handling for possible minors (FR-PRIV-05), a named grievance contact, a deletion process, a retention schedule, and security safeguards. The specific obligations, and which are in force on the launch date, are for legal counsel to validate (§19.5, LG-05). This PRD is not legal advice, and a completed checklist doesn't make the site compliant.
- Dependency hygiene: lockfile, Dependabot/Renovate, `npm audit` in CI.

### 15.9 Deployment and operations

GitHub repository → GitHub Actions CI (typecheck, schema validation, unit tests, build, Playwright and axe, Lighthouse CI budgets) → preview deployments per PR → production on merge to `main`. Scheduled workflows:
- **Daily, 02:00 IST:** production build and deploy, with freshness enforcement (§10.4).
- **Every 6 h:** the freshness monitor checks `/build-info.json`.
- **Daily:** a synthetic test enquiry runs through both channels (§15.5.3).
- **Weekly:** the freshness report and the link checker.

Failed scheduled runs email the owner and the developer. DNS and domain are on Cloudflare. Uptime monitoring covers `/` and `/api/enquire?health=1`.

### 15.10 Testing strategy

| Layer | Tooling | Covers |
|---|---|---|
| Content | Zod schema at build, plus a custom check that every Fact has a source | FR-ADMIN-01, FR-TRUST-02 |
| Content guards | Build-time checks | A volatile Fact without `validUntil` fails the build. A banned phrase fails it (FR-TRUST-08). So does a medical `GuidanceNote` without an approved adviser (FR-MED-03), or `commercialRelationship: unknown` after LG-02 |
| Unit | Vitest | Freshness computation with fixed build times (lookahead edges: 49 h, 48 h and 47 h before expiry), indexability gate, phone normalisation, enquiry validation, idempotency |
| E2E | Playwright (Chromium, WebKit, Firefox; mobile viewport 360×740) | Journeys J1–J8. Every row of §15.5.1: JS disabled, `challenges.cloudflare.com` blocked, Cloudflare's **always-pass and always-fail Turnstile test site keys**, `fetch` blocked so the native POST takes over. Filter URL state. The zero-results state |
| Enquiry delivery | Function tests with mocked channels | All four outcomes in §15.5.2, retries, the duplicate key returning the existing row, and no personal data in log lines |
| Accessibility | @axe-core/playwright on every template, plus manual keyboard and screen-reader passes (NVDA, VoiceOver) before launch | 0 serious or critical issues |
| Motion | Playwright with `reducedMotion: 'reduce'` emulation: assert that content is visible and no transforms are applied | §13.4 |
| Performance (lab) | Lighthouse CI with budgets on every PR and on the release candidate | NFR-PERF-02/03, a launch gate |
| Performance (field) | Cloudflare Web Analytics RUM, then CrUX once the site is eligible | NFR-PERF-01, after launch |
| Links | lychee link checker (weekly) | Source URLs still resolve |
| Visual regression | Playwright screenshots of key templates | P1 |

---

## 16. Non-functional requirements

| ID | Requirement | Target / AC | P |
|---|---|---|---|
| NFR-PERF-02 | **Launch gate: lab performance.** Lighthouse CI, mobile emulation (Moto G Power-class, Slow 4G) | On Home, both hubs, a college page and enquiry: Performance ≥ 90, lab LCP ≤ 2.5 s, TBT ≤ 200 ms, CLS ≤ 0.05 | P0, blocks release |
| NFR-PERF-03 | **Launch gate: weight budgets** | §15.7 enforced in CI | P0, blocks release |
| NFR-PERF-01 | **Post-launch: field Core Web Vitals**, mobile p75 | LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 (Google's "good" thresholds). Assessed only once there are ≥ 28 days of data **and** ≥ 1,000 mobile page loads per template group [REC threshold], from Cloudflare Web Analytics RUM, then CrUX when eligible. Until then, nothing about field CWV is reported as met or missed | P0 to measure; target reviewed at 8 weeks |
| NFR-A11Y-01 | WCAG 2.2 AA conformance | axe 0 serious or critical. Manual audit checklist signed off | P0 |
| NFR-A11Y-02 | Reduced motion | §13.4, tested | P0 |
| NFR-COMPAT-01 | Browsers | Latest 2 versions of Chrome, Edge, Firefox, Safari; Samsung Internet; iOS Safari 16+. All content and navigation work without JS. Without JS, enquiries fall back to call, WhatsApp and email (FR-ENQ-11) | P0 |
| NFR-RESP-01 | Viewports | 320–1920 px, with no horizontal scroll | P0 |
| NFR-SEO-01 | Technical SEO | Valid sitemap, canonical URLs, unique titles, JSON-LD passes the Rich Results and Schema validators, no indexable thin pages | P0 |
| NFR-SEC-01 | Headers and form security | §15.8. Spam rate below 5% of submissions after filtering | P0 |
| NFR-PRIV-01 | DPDP-aligned data handling | §8.6 | P0 |
| NFR-REL-01 | Enquiry delivery | The three guarantees in §15.5.3: no silent loss; ≥ 99.5% "Received" on first attempt per month; partial failures reconciled within 1 working day | P0 |
| NFR-MAINT-01 | Content edits | A college record edit goes live within 10 minutes of approval, without code changes | P0 (PR) / P1 (CMS) |
| NFR-I18N-01 | Localisation readiness | Strings live in content files, not hard-coded. `lang` attributes are set. Fonts are chosen with Indic support | P1 |
| NFR-DATA-01 | Freshness | The guarantee in §10.4.4: no volatile value is served after `validUntil`, provided a build succeeds in every 48-hour window. Lapses are detected within 6 h and reported as exposure hours (target: 0) | P0 |

---

## 17. MVP scope and deferred features

### 17.1 MVP (P0, launch)

- Home (all 10 sections, testimonials hidden, both pathways visible), About, Services, the **Engineering hub** and the **Medical hub** [OWNER DECISION OD-02], FAQ, Contact, Enquire with thank-you, and the legal pages (privacy, terms, disclaimer, cookies, plus refund if fees are charged).
- **Medical at launch = M1**, plus M1-P only if BM-01b covers medical. M2 personalised advice switches on only when LG-03 passes, and that may happen after launch (§2.5).
- Services, process and disclosure copy that reflects the **confirmed BM-01 answers** (LG-02).
- College index with filters and search, and college detail pages for **25–40 verified colleges** (Q-07).
- The Fact and Guidance system, daily freshness builds with lookahead and monitoring (§10.4), and the quality gate for indexing.
- The enquiry pipeline (form, Turnstile, primary sheet plus secondary email, digest, alerts, synthetic test), the no-JS and Turnstile fallback, WhatsApp and call CTAs, and the mobile action bar.
- Motion by tier (§13.3.1): T1 signature (hero map depth M-01/M-02/M-04/M-05/M-06, signal scanner M-08, route switch M-09, method progress M-12, college detail M-23) and T2 essential feedback. T3 items (including idle motion behind the pause control) ship only if the lab budgets and the mobile frame-rate check pass.
- Plausible analytics with events. SEO foundations (sitemap, JSON-LD, OG images).
- 3 cornerstone guides (recommended, Q-09).

### 17.2 Deferred

| Feature | Phase | Reason for deferral |
|---|---|---|
| M2: personalised medical recommendations | When LG-03 passes | Needs a verified medical-admissions adviser (§2.5). The medical hub itself is **not** deferred |
| Course pages (`/courses/`) | P1 | Needs enough indexed colleges to avoid thin pages |
| Guides programme (1–2 per month), round alerts, notice bar | P1 | Content operations need to exist first |
| Slot booking (Cal.com/Google) | P1 | Forms plus calls are enough to validate demand |
| Git-based CMS UI | P1 | Editing via PR is fine at low volume |
| Cross-page view transitions (M-18) | P1 | Polish, after the core is stable |
| Testimonials / stories | P1–P2 | Only once verified, consented entries exist (FR-TRUST-05) |
| Paid consultation checkout | P2 | Depends on the pricing decision. Needs the refund policy first |
| Compare colleges, map view | P2 | Needs a larger verified dataset |
| Location SEO pages | P2 | Doorway-page risk until there's local depth |
| Kannada / Hindi | P2 | Needs translation and review capacity |
| Dark theme | P2 | Not needed for conversion |
| WhatsApp Business API automation | P2 | Manual handling is fine at launch volume |
| Rank/cut-off predictors, live seat matrices | Not planned | Liability, data licensing and accuracy |

---

## 18. Phased implementation roadmap

Durations are **rough estimates for one developer with owner input**, and they're mostly gated by owner decisions and research. **Timing note** [ASSUMPTION]: the main admission season runs from about May to October (results and counselling rounds). Launching by **March 2027** gives search engines time to index the site before demand peaks.

| Phase | Scope | Depends on | Est. | Exit criteria |
|---|---|---|---|---|
| **0 — Decisions and inputs** | Approve PRD v0.3. Start answering BM-01, Q-02, Q-03, Q-05 and Q-06. Instruct legal counsel (LG-05). Start the entity, name, domain and trademark work (LG-01). Contact channels (Q-11). Book photography. Start college research. **Only PRD approval blocks Phase 1.** The rest runs in parallel and gates launch, not design | — | 1–2 wks to approve; the other items continue in parallel | PRD approved. Decisions register (§19.2) owners assigned. Claims register started |
| **1 — Brand system and prototype** | Run `brand-intake` (it produces `brand.md` and `MOTION.md` from §11 and §13) using the **`[CONSULTANCY NAME]` placeholder wordmark**, a simple typeset mark in the display face, clearly a placeholder [OWNER DECISION OD-01]. Tokens. **A coded prototype limited to:** (1) the Decision Atlas hero, with both pathway nodes, the stage selector and the scroll flatten; (2) §01 with the signal scanner; (3) §02 route switching; (4) §03 method progress; (5) one illustrative engineering college detail page. These cover the owner's three signature interactions: hero map depth, pathway switching and scroll-progress process. Motion covered: T1, plus the reduced-motion, pause and keyboard behaviour for each. BM-01-dependent copy uses neutral placeholders. `design/decision-atlas-motion-study.html` is the starting reference | PRD v0.3 approval only. Not the final name | 2 wks | Owner approves the prototype on a phone and a desktop. The prototype passes axe, keyboard and reduced-motion checks and the Home lab budget |
| **2 — Foundation** | Repo, Astro, CSS layers and tokens, primitives, layouts, CI (lint, axe, Lighthouse), Cloudflare previews, the analytics stub | 1 (tokens; can start in the last week of phase 1) | 1–2 wks | Template pages pass all CI gates |
| **3 — Core pages and enquiry** | Home, About, Services, both hubs (medical as M1), FAQ, Contact, legal page shells, the enquiry pipeline end to end with fallbacks, alerts and the synthetic test, and the mobile action bar | 2. Final service, disclosure and legal copy needs BM-01 and counsel. Pages can be built with placeholders first | 2–3 wks | J1, J3, J5, J7 and J8 pass. All four delivery outcomes are tested |
| **4 — Data and discovery** | Schemas (including `validUntil`, `commercialRelationship` and advisers), freshness builds and the monitor, index and detail templates, 25–40 records, the quality gate, JSON-LD | 2. Research (begun in 0) | 2–3 wks | J2 and J4 pass. The freshness monitor alerts in a staged test. 100% of facts have sources |
| **5 — Motion, SEO and QA** | T2 motion, plus T3 where the budgets allow (each briefed with `motion-brief-writer`), OG images, sitemap, the manual accessibility audit, claims-register sign-off, cross-device QA | 3, 4 | 1–2 wks | All P0 ACs and the lab NFRs met. Owner sign-off |
| **Launch** | DNS, Search Console, analytics goals, RUM, monitoring. **All launch gates LG-01 to LG-08 have passed (§19.3)** | 5 and the gates | — | Field CWV are assessed after the traffic threshold (NFR-PERF-01) |
| **6 — P1** | CMS, booking, courses, guides cadence, notices, view transitions, verified testimonials | Launch + 4–8 wks of data | Ongoing | |
| **7 — P2** | Payments, compare/map, locations, languages | P1 + evidence | Later | |

**Critical path:** PRD v0.3 approval → prototype approval → core pages → launch gates. Naming no longer sits on the design path (OD-01). It's now a launch gate (LG-01), alongside BM-01 (LG-02), employer permission (LG-04) and legal review (LG-05). These run in parallel with Phases 1–5 and can delay launch if they're started late. College research is the **largest owner-time cost** and should start in Phase 0.

**Legal timing note:** the main obligations of the DPDP Rules 2025 are reported to apply from 13 May 2027 (§19.5). That is shortly after the target launch. The REC is to launch already meeting those obligations, rather than retrofitting them mid-season. Counsel confirms (LG-05).

---

## 19. Risks, decisions register, launch gates and questions

### 19.1 Risks

| ID | Risk | Likelihood / impact | Mitigation |
|---|---|---|---|
| **R-01** | **Employment and conflict of interest.** The founder is a serving Professor and HOD at NCET. Employer rules may restrict paid outside work, or use of the institution's name or premises. Recommending one's own institution is a conflict of interest. | Medium / **High** | Q-02 → LG-04. Written permission or a NOC before launch. No NCET name, logo or photos without approval. An employment disclosure (§14.6). A written policy for advising on NCET (disclose it, and offer alternatives). |
| **R-02** | **Payments from colleges, if any,** conflict with trust-first positioning and may raise legal or ethical issues. | Unknown / High | BM-01e → LG-02. Until it's answered, the site makes no claim either way. If payments exist: Variant B disclosure, a per-college `commercialRelationship` flag, and no "independent" wording. |
| R-03 | Exposure to misleading-advertising claims (consumer protection law; regulators have targeted education marketing). | Medium / High | Banned phrases enforced by build lint (FR-TRUST-08), the claims register, counsel review (§19.5 item 10). |
| **R-04** | **Medical advice given without verified expertise** (the founder's field is CSE). | High / High | The M1/M2 split, LG-03, FR-MED-01–03, and scope wording on every medical touchpoint (§2.5). |
| R-05 | Inaccurate or stale college data harms trust and creates liability. | Medium / High | Fact provenance, the build-time lookahead with daily builds and a 6-hourly monitor (§10.4), two-person fee review, disclaimers. |
| R-06 | Copyright or trademark (college logos, photos, prospectus text). | Medium / Medium | No third-party imagery or text. Typographic mastheads. Link out. |
| **R-07** | **Personal data of students who may be under 18**, and changing DPDP obligations. | High / High | FR-PRIV-05, parent or guardian consent, data minimisation, cookieless analytics with no ad pixels, counsel review against the provisions in force at launch (LG-05, §19.5). |
| R-08 | Spam or fake leads. | Medium / Low | Turnstile, honeypot, rate limit. No unverified submissions accepted (D-13). |
| R-09 | Owner bandwidth (research, response times, gate decisions). | High / High | A small launch dataset, a documented SLA, a research assistant (Q-10), and gate owners assigned in Phase 0. |
| R-10 | Launch misses the season, now with more gates. | Medium / Medium | Start gate work in Phase 0, in parallel with design. Ship P0 by March 2027. Defer P1. |
| R-11 | Motion hurts performance on low-end Android. | Medium / Medium | Tiering (§13.3.1). T3 is cut if the budgets fail. Device gating. Lab budgets block release. |
| R-12 | Scope creep into a full directory. | Medium / Medium | Non-goals (§5.2). The quality gate. |
| R-13 | The final brand name conflicts with an existing trademark. | Low / Medium | Trademark search before the name is committed (LG-01). The placeholder is used until then. |
| R-14 | **The site misdescribes the real business model.** | Medium / High | BM-01 matrix, LG-02, claims register. Re-review whenever services change. |
| R-15 | The scheduled build or deploy pipeline is unavailable (GitHub Actions or Cloudflare outage). | Low / Medium | The 48-hour lookahead absorbs one missed build. The monitor alerts within 6 h. Emergency suppression and rollback runbook (§10.4.2). |
| R-16 | Both enquiry channels fail at once. | Low / Medium | The user is told and offered alternatives. A daily synthetic test. If monthly both-channel failures exceed 0.5%, add a durable queue (§15.5.3). |
| R-17 | The GSAP licence terms change. | Low / Low | Pin the version. Earlier versions keep their original terms, per the licence. Recheck before launch (§13.5). |

### 19.2 Decisions register

**Confirmed owner decisions**

| ID | Decision | Status | Affects |
|---|---|---|---|
| OD-01 | Use the `[CONSULTANCY NAME]` placeholder. Naming does not block design exploration or the Phase 1 prototype. Legal entity, final domain and trademark clearance are resolved before launch. | **[OWNER DECISION]** | §18 Phase 0/1, LG-01 |
| OD-02 | Engineering and medical pathways are both included at launch (P0). Medical guidance has an honest, defined scope. The founder is not assumed to have medical-domain expertise. | **[OWNER DECISION]** | §2.5, FR-MED-*, §12.5, LG-03 (M2 only) |
| OD-03 | **Decision Atlas** is the approved visual and motion direction (replaces Margin & Ledger; keeps its Fact/Guidance status grammar, §11.8), together with the conflict resolutions in §11.0 | **[OWNER DECISION]** | §11–§13, Phase 1 |
| OD-04 | The atlas stamp reads **"FEWER UNKNOWNS"** (it replaces "NO GUESSWORK", which echoed the reference site's copy) | **[OWNER DECISION]** | §11.5, §12.1.7 |
| OD-05 | **Email is optional** on the enquiry form. Phone stays required | **[OWNER DECISION]** | §14.3, FR-ENQ-01, §11.0 #8 |
| OD-06 | The core audience is families seeking **management-quota seats** at colleges in India. BM-01c is offered as the core service. Fees, who pays, any college payments (BM-01e) and money handling (BM-01h) are still unresolved. Recorded during brand-intake | **[OWNER DECISION]** | §2.4, §2.5, §4, brand.md |
| OD-07 | **Phase 1 complete.** Brand system (brand.md, MOTION.md) and the scoped prototype approved, 23 Oct 2026 | **[OWNER DECISION]** | §18 Phase 1 exit, Phase 2 may start |
| OD-08 | **GSAP is adopted** for all motion (core, ScrollTrigger, SplitText, DrawSVG, Flip; Standard License, Appendix A), replacing the native-first rule of D-07. MOTION.md values still govern every curve and timing; GSAP's named eases are not used. **One pinned scene** is allowed: §03 The method travels sideways on desktop ≥ 1240 px at native scroll speed (M-28). Budgets: Home ≤ 80 KB, other pages ≤ 60 KB gzipped JS. Decided 24 Oct 2026 | **[OWNER DECISION]** | §13.3, §13.5, §15.7, MOTION.md |

**Unresolved decisions (owner input required; nothing assumed)**

| ID | Decision needed | Status | Blocks |
|---|---|---|---|
| **BM-01 a–h** | Services offered, who delivers each one, who pays, any payment from colleges, money handling (§2.4) | **[UNRESOLVED], highest priority** | LG-02; Services, process, FAQ and disclosure copy |
| Q-01 | Final name, legal entity, domain, trademark clearance | [UNRESOLVED] | LG-01 (launch only) |
| Q-02 | Employer permission; whether NCET may be named; the policy on advising about NCET | [UNRESOLVED] | LG-04 |
| Q-03 | Pricing model, whether prices are public, refund policy | [UNRESOLVED] | Services copy, refund page, FR-ENQ-09 |
| Q-05 | Coverage: exams, authorities, states, programmes | [UNRESOLVED] | Hub content, `areaServed`, "across India" wording |
| Q-06 | Who the medical-admissions adviser is, and the evidence of their expertise | [UNRESOLVED] | LG-03 (M2 only; the hub launches regardless) |
| Q-07 | The launch college set (25–40) and who researches it | [UNRESOLVED] | Phase 4 |
| Q-08 | Photo shoot and permitted locations | [UNRESOLVED] | Final imagery. The prototype uses labelled placeholder images |
| Q-09 | Three cornerstone guides at launch, and who writes and approves them | [UNRESOLVED] | — |
| Q-10 | Team, response SLA, second-person fee check | [UNRESOLVED] | FR-ENQ-05 copy, §10.5 |
| Q-11 | Phone, WhatsApp, email and address to publish | [UNRESOLVED] | LG-07 |
| Q-12 | Analytics tool | [UNRESOLVED] (REC D-10) | §14.7 |
| Q-13 | English-only launch | [UNRESOLVED] (REC: yes) | A-07 |
| Q-14 | Lead store: Google Sheet or a CRM | [UNRESOLVED] (REC: Sheet) | §15.5 |
| Q-15 | The verification mechanism for parental consent for under-18 students | [UNRESOLVED], for counsel | LG-05, FR-PRIV-05 |
| Q-16 | Retention period, grievance contact and deletion process | [UNRESOLVED], for counsel | LG-05, FR-PRIV-03/04 |

**Recommendations awaiting approval**

| ID | Recommendation | Section |
|---|---|---|
| D-01 | Positioning: "Choose a college the way an educator would", with the BM-01 guardrail | §2.3, §14.1 |
| D-03 | Fact vs Guidance as a visible system. Expiring volatile data hidden by a build-time lookahead | §10.3–10.4 |
| D-04 | A curated launch dataset of 25–40 colleges, no scraping, no licensed data | §10.1 |
| D-05 | Astro static plus one serverless function on Cloudflare Pages. No CMS, database or queue at launch | §15 |
| D-06 | Hand-authored CSS (no Tailwind), vanilla TS islands (no React) | §15.1 |
| D-07 | ~~Native-first motion~~ **Superseded by OD-08 (GSAP adopted).** Motion still delivered by tier | §13.3.1, §13.5 |
| D-08 | Testimonials hidden until verified and consented, minimum 3 | FR-TRUST-05 |
| D-09 | No rank predictor and no seat-availability claims | §5.2 |
| D-10 | Plausible (cookieless) for events | §14.7 |
| D-11 | A coded prototype instead of static mockups for design approval | §18 |
| D-12 | Daily scheduled builds, 48-hour lookahead, 6-hourly freshness monitor, weekly report | §10.4 |
| D-13 | Enquiry delivery: lead store primary, email secondary, hourly digest, idempotency, no queue. Online submission requires JS (Turnstile), with call, WhatsApp and email as the fallback | §15.5 |
| D-14 | Don't use the phrase "direct admission" even if BM-01c is offered | §14.1 |
| D-15 | Prototype scope (v0.3): atlas hero with flatten, the §01 signal scanner, the §02 route switch, the §03 method progress, and one illustrative college detail page. Motion: T1 | §18 |
| D-17 | Prototype tooling: client-side routing, `/manus-routes.json` and port 3000 on `0.0.0.0` apply **only if** the prototype is built in that tool. Production stays a static multi-page site. Use the longer hub slugs and redirect `/engineering` and `/medical` | §11.0 #6, §12.5 |
| D-18 | A visible "Pause motion" control for idle motion, defaulting to paused under reduced motion (WCAG 2.2.2) | §13.4 |
| D-16 | Cloudflare Web Analytics, only for real-user CWV | §15.1, §16 |

**Assumptions still to confirm:** A-04 (Bengaluru base, nationwide online), A-05 (no licensed database), A-06 (phone, WhatsApp and form as channels), A-07 (English at launch), A-08 (empty repository). A-01 to A-03 were withdrawn or superseded in v0.2 (§3.3).

### 19.3 Launch gates

The public site launches only when LG-01, LG-02 and LG-04 to LG-08 have passed. **LG-03 gates the M2 medical service, not the site.**

| Gate | Passes when | Depends on |
|---|---|---|
| **LG-01** Brand and entity | Final name chosen and trademark-searched, legal entity registered, domain secured, placeholder replaced everywhere (lint check for `[CONSULTANCY NAME]`) | Q-01 |
| **LG-02** Business model | BM-01 a–h answered in writing. Services, process, "How we're paid", FAQ and the disclaimer variant approved. No college record has `commercialRelationship: unknown` | BM-01, Q-03 |
| **LG-03** Medical advice (M2 only) | The five conditions in §2.5 are met | Q-06 |
| **LG-04** Employer | Written permission or NOC on file. Disclosure wording approved | Q-02 |
| **LG-05** Legal review | Counsel has reviewed §19.5 against the provisions in force on the launch date, and approved the privacy notice, consent flow (including minors), retention, grievance process, terms, disclaimers and refund policy (if any) | Q-15, Q-16 |
| **LG-06** Claims | Claims register signed off. Banned-phrase lint passing. No visible placeholders | All copy |
| **LG-07** Contact | Phone, WhatsApp, email (and address, if published) live and tested | Q-11 |
| **LG-08** Technical readiness | Lab budgets and axe pass. J1–J8 pass. Synthetic enquiry passing for 7 consecutive days. Freshness monitor live. ≥ 25 verified records | Phases 2–5 |

### 19.4 Questions for the owner (highest impact first)

1. **BM-01:** please fill in the service matrix in §2.4, including any payment or benefit from colleges, who delivers each service, and whether the consultancy ever handles fees.
2. **Q-02:** employer permission, whether NCET may be named, and how advising about NCET will be handled.
3. **Q-06:** is there a medical-admissions adviser? Who, and what evidence of their expertise can be published? (The hub launches with M1 either way.)
4. **Q-03:** pricing model, whether prices are public, and the refund policy.
5. **Q-05:** which exams, authorities, states and programmes you actively support.
6. **LG-05:** who will act as legal counsel, and by when can they review §19.5?
7. **Q-01:** when will the entity, name, domain and trademark work start? (It doesn't block design.)
8. **Q-11, Q-10, Q-07:** contact details, team and SLA, and the launch college set with its researcher.
9. **Q-08, Q-09, Q-12–Q-14:** photography, guides, analytics, lead store.

### 19.5 Legal review checklist (for counsel)

> **This is not legal advice, and completing this checklist does not make the site compliant.** It lists what legal counsel must validate. Counsel must confirm which requirements apply **on the intended launch date**, in particular for minors' data, consent, retention and grievance handling.

**References**
- **Official publication hub:** Ministry of Electronics and Information Technology, Data Protection Framework: https://www.meity.gov.in/data-protection-framework (the DPDP Act 2023, the DPDP Rules 2025 and related notifications). *On 23 Oct 2026 this page couldn't be read with automated tools: it returned 403, then rendered empty. The dates below come from secondary legal summaries. Counsel must confirm them against the official Gazette text on the MeitY hub.*
- **Reported notification and phased commencement** (secondary sources, to be confirmed). The DPDP Rules 2025 were notified on 13 Nov 2025. One summary cites G.S.R. 846(E); another reports Gazette publication on 14 Nov 2025.
  - **From 13 Nov 2025:** Rules 1, 2 and 17–21 (definitions; the Data Protection Board).
  - **From 13 Nov 2026:** Rule 4 (consent managers).
  - **From 13 May 2027:** Rules 3, 5–16 and 22–23, which cover notice and the main obligations on data fiduciaries, together with the corresponding provisions of the Act.
- **What this means here:** the target launch (March 2027) falls before 13 May 2027, but most enquiry data will be collected during the season that follows it. **[REC]: launch already meeting the 13 May 2027 obligations.**

| # | Area | Question for counsel | Where it lands in the product |
|---|---|---|---|
| 1 | Roles | Is the consultancy the Data Fiduciary for enquiry data? Are the Google Sheet, the email provider, Cloudflare and the analytics provider Data Processors, and what contracts are needed? | §15 |
| 2 | Notice | What content, format and language options must the notice shown at collection have? | FR-PRIV-01 |
| 3 | Consent | Wording, specificity, withdrawal that's as easy as giving consent, and keeping proof of consent (we store the text version) | FR-PRIV-01 |
| 4 | **Children (under 18)** | What mechanism counts as *verifiable* consent from a parent or lawful guardian for a web enquiry? Is a parent submitting on the student's behalf enough? Do any exemptions apply? Does the analytics setup (cookieless, no profiling, no ads) satisfy the prohibition on tracking, behavioural monitoring and targeted advertising directed at children? | FR-PRIV-05, §14.3, §14.7 |
| 5 | Minimisation | Is every field in §14.3 justified? How should optional exam rank or score be handled? | §14.3 |
| 6 | Retention and erasure | What is the retention period? Must data be erased once its purpose is fulfilled? Must individuals be notified before erasure? | FR-PRIV-04, Q-16 |
| 7 | Rights and grievance | Who is the contact for questions? What is the timeline for handling grievances? What are the processes for access, correction, erasure and nomination? | FR-PRIV-03, Q-16 |
| 8 | Security and breach | What safeguards are reasonable for the Sheet and email? What are the process and timelines for notifying the Board and affected individuals of a breach? | §15.8 |
| 9 | Cross-border | Processors outside India (Google, the email API, Cloudflare): does any restriction apply? | §15 |
| 10 | Advertising claims | Under the Consumer Protection Act 2019 and the applicable CCPA guidelines on misleading advertisements, review the banned phrases, disclaimers, BM-01 disclosures and "How we're paid" | §14.1, §14.6 |
| 11 | Business-model legality | Whatever BM-01c/d/e arrangements are confirmed (quota-route support, referrals, commissions): are they permissible, what must be disclosed, and which state laws apply (for example, state capitation-fee legislation)? | §2.4 |
| 12 | Employment | Does the founder's service agreement or employer policy permit this activity? | LG-04 |
| 13 | Policy pages | Drafting terms, disclaimer, refund (if fees are charged) and privacy | §7.1 |
| 14 | Cookies and Turnstile | Confirm no consent banner is needed with cookieless analytics. Check how Turnstile processes data and whether it needs disclosure | FR-PRIV-02 |

---

## 20. PRD review checklist (v0.2)

Tick to approve, or comment against the ID.

**v0.2 changes**
- [x] The revision history accurately reflects the owner's decisions OD-01 to OD-05.
- [ ] The M1/M2 medical split and LG-03 (§2.5) describe the intended medical scope honestly.

**Business model (blocks launch, not design)**
- [ ] BM-01 a–h answered (§2.4), or an owner and a date assigned.
- [ ] The guardrail is accepted: no independence, no-affiliation or no-commission wording until confirmed (§2.3).
- [ ] Banned phrases accepted, including D-14 ("direct admission").

**Facts and claims**
- [ ] The founder facts in §3.1 are correct and may be used.
- [ ] The remaining assumptions A-04 to A-08 are confirmed or corrected.
- [ ] Q-02 (employer) has an owner and a date.

**Scope**
- [ ] The sitemap (§7.1), the MVP (§17.1) and the deferred list (§17.2) are approved, with both hubs at P0.
- [ ] The launch college count and the researcher are agreed (Q-07).

**Design and motion**
- [x] The "Decision Atlas" direction and the conflict resolutions in §11.0 are approved (OD-03).
- [x] GSAP adopted (OD-08, supersedes D-07). The pause control (D-18) still needs approval.
- [x] The stamp text is chosen: "FEWER UNKNOWNS" (OD-04).
- [ ] The hero H1 is chosen (§14.1, option E recommended).
- [x] Email is optional (OD-05).
- [ ] The motion study (`design/decision-atlas-motion-study.html`) has been reviewed on a phone and a desktop, including with reduced motion on.
- [ ] The prototype scope is approved (D-15): atlas hero, signal scanner, route switch, method, one college page, T1 motion.
- [ ] The motion tiers (§13.3.1) are approved. Reduced-motion, keyboard and content-visibility rules (§13.4) are unchanged.

**Technical**
- [ ] The freshness design and its guarantee (D-12, §10.4) are acceptable.
- [ ] Enquiry delivery and the no-JS policy (D-13, §15.5) are acceptable.
- [ ] Separating lab budgets (launch gate) from field CWV (post-launch) is acceptable (§16).
- [ ] The architecture (D-05, D-06, D-07, D-16) is approved.

**Legal**
- [ ] Counsel has been appointed to review §19.5 (LG-05).
- [ ] It is understood that §19.5 is not legal advice and doesn't establish compliance.

**Go / no-go**
- [ ] Owners and dates assigned for LG-01 to LG-08.
- [x] **Approval given to begin Phase 1 (`brand-intake` and the scoped prototype).**
- [x] Phase 1 exit: prototype approved by the owner (OD-07).

---

## Appendix A — Sources consulted

Accessed 23 Oct 2026 unless noted.

- Founder profile: https://drlohithjj.in/ (accessible; the single-page site was read in full).
- Reference site: https://edukraft.in/ (homepage accessible; subpages not individually reviewed).
- Careers360 NEET counsellor guide: https://medicine.careers360.com/articles/how-to-choose-neet-counsellor (first ~100k characters read).
- Avanti Fellows admission counselling: https://freecoachingdelhi.avantifellows.org/student-corner/admission-counselling
- Search results for local consultancies (IndiaMART listings, neet-ug-guidance.odoo.com): surface-level only, claims not verified.
- Crimson Education India (https://www.crimsoneducation.org/in): **not accessible** (HTTP 429), not analysed.
- **GSAP Standard License:** https://gsap.com/community/standard-license/ (read in v0.2).
- **MeitY Data Protection Framework hub:** https://www.meity.gov.in/data-protection-framework (v0.2; returned 403 to automated fetch and rendered empty in a browser; needs manual review).
- **Secondary summaries of the DPDP Rules 2025 commencement** (v0.2; to be confirmed by counsel): S.S. Rana & Co. (https://ssrana.in/articles/meity-notifies-final-digital-personal-data-protection-rules-2025/), SCC Online (https://www.scconline.com/blog/post/2025/11/14/meity-notified-digital-personal-data-protection-rules-2025/), AZB & Partners (https://www.azbpartners.com/bank/update-indias-digital-personal-data-protection-framework-comes-into-effect/), Mondaq (https://www.mondaq.com/india/data-protection/1708164/digital-personal-data-protection-rules-2025-notified).
- Installed skills read: `~/.claude/skills/{motion-effects (+references/effects.md), brand-intake, motion-brief-writer}`, `hyperframes-animation` (plugin), plus the skill descriptions for the rest.

**Needs manual verification:**
- The founder facts against independent sources (NCET website, Google Scholar, ORCID).
- The exam and counselling-authority processes for the 2027 cycle.
- The DPDP Rules 2025 text and commencement dates, from the official Gazette.
- The employer policy.
- The GSAP licence terms at implementation time.
- The trademark search for the final name.
