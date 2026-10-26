/* College catalogue (PRD §10). One source of truth for the directory, filters, detail pages, related colleges
   and enquiry context. Records live in src/data/*.json; validate() runs when a page imports this module, so bad
   data fails the build, and again in tests. Fees are volatile facts: withheld inside the freshness lookahead (§10.4). */
import { z } from 'astro/zod';
import sourcesJson from '../data/sources.json';
import collegesJson from '../data/colleges.json';
import programmesJson from '../data/programmes.json';
import feesJson from '../data/fees.json';
import { BUILD_TIME, isWithheld } from './freshness';

export const STREAMS = { engineering: 'Engineering', medical: 'Medical' } as const;

export const TYPES = {
  iit: 'Indian Institute of Technology',
  nit: 'National Institute of Technology',
  'state-university': 'State public university',
  'private-university': 'Private university',
  'deemed-university': 'Deemed to be university',
  'private-college': 'Private college'
} as const;

/** Admission routes, by stream. Medical routes (NEET-UG via MCC / state authorities) arrive with medical records. */
export const ROUTES = {
  kcet: { stream: 'engineering', label: 'KCET', authority: 'KEA', about: 'Karnataka Common Entrance Test. KEA allots government-quota seats by rank, for Karnataka-eligible candidates.' },
  comedk: { stream: 'engineering', label: 'COMEDK UGET', authority: 'COMEDK', about: 'COMEDK’s entrance test, open to candidates from any state, for its share of seats in member colleges in Karnataka.' },
  management: { stream: 'engineering', label: 'Management quota', authority: 'Institution', about: 'Seats the institution fills itself under the state’s rules, usually at a higher fee.' },
  nri: { stream: 'engineering', label: 'NRI / foreign national quota', authority: 'Institution', about: 'Seats the institution offers to NRI, PIO and foreign-national candidates.' },
  'josaa-jee-advanced': { stream: 'engineering', label: 'JEE Advanced', authority: 'JoSAA', about: 'IIT seats are allotted through JoSAA counselling on JEE Advanced rank.' },
  'josaa-jee-main': { stream: 'engineering', label: 'JEE Main', authority: 'JoSAA', about: 'NIT seats are allotted through JoSAA counselling on JEE Main rank.' },
  'institution-jee-main': { stream: 'engineering', label: 'JEE Main (university quota)', authority: 'Institution', about: 'Seats the university fills on JEE Main rank through its own admission process.' },
  bitsat: { stream: 'engineering', label: 'BITSAT', authority: 'BITS Pilani', about: 'BITS Pilani’s own admission test.' }
} as const;

export const BRANCHES = {
  'computer-science': 'Computer science & IT',
  'ai-data': 'AI, ML & data science',
  electronics: 'Electronics & communication',
  electrical: 'Electrical',
  mechanical: 'Mechanical, industrial & production',
  civil: 'Civil & environmental',
  chemical: 'Chemical',
  biotech: 'Biotechnology & bio-engineering',
  aerospace: 'Aerospace & naval',
  materials: 'Metallurgy, materials & mining',
  'maths-physics': 'Maths, physics & computing',
  other: 'Other (design, energy, textiles, pharma)'
} as const;

const keys = <T extends object>(o: T) => Object.keys(o) as [Extract<keyof T, string>, ...Extract<keyof T, string>[]];
const SLUG = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'lower-case words joined by hyphens').max(60);
const DATE = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD');
const HTTPS = z.string().url().refine(u => u.startsWith('https://'), 'must be an https URL');
const RUPEES = z.number().int().nonnegative();

const Source = z.object({
  id: SLUG, kind: z.enum(['official-site', 'fee-notice', 'counselling-authority', 'ranking']),
  publisher: z.string().min(2), title: z.string().min(4), url: HTTPS, issuedOn: DATE.optional(), accessedOn: DATE
}).strict();

const Sourced = z.object({ sourceId: SLUG });
const College = z.object({
  slug: SLUG, name: z.string().min(3), shortName: z.string().min(2), stream: z.enum(keys(STREAMS)),
  state: z.string().min(3), city: z.string().min(2), address: z.string().optional(),
  website: HTTPS, type: z.enum(keys(TYPES)),
  affiliation: z.string().optional(), autonomous: z.boolean().optional(), established: z.number().int().min(1800).max(2030).optional(),
  nirf: Sourced.extend({ year: z.number().int(), rank: z.number().int().positive().optional(), band: z.string().regex(/^\d+-\d+$/).optional() })
    .refine(n => !!n.rank !== !!n.band, 'nirf needs exactly one of rank or band').optional(),
  accreditation: z.array(Sourced.extend({ body: z.string(), grade: z.string() })).optional(),
  codes: z.object({ kea: z.array(z.string().regex(/^E\d{3}$/)).optional(), comedk: z.array(z.string().regex(/^E\d{3}$/)).optional() }).strict().optional(),
  routes: z.array(z.enum(keys(ROUTES))).min(1),
  eligibility: Sourced.extend({ text: z.string().min(20), scope: z.string().optional() }).optional(),
  notes: z.array(Sourced.extend({ text: z.string().min(10) })).optional(),
  feePageSourceId: SLUG.optional(),
  // where a fact came from a different document than sourceIds[0]
  addressSourceId: SLUG.optional(), affiliationSourceId: SLUG.optional(), establishedSourceId: SLUG.optional(),
  sourceIds: z.array(SLUG).min(1), verifiedOn: DATE,
  commercialRelationship: z.enum(['unknown', 'none', 'referral', 'commission', 'other']) // internal, PRD §10.2
}).strict();

const Programme = z.object({
  college: SLUG, slug: SLUG, name: z.string().min(3), branch: z.enum(keys(BRANCHES)),
  degree: z.enum(['B.E.', 'B.Tech', 'B.Tech + M.Tech (dual degree)']),
  durationYears: z.number().int().min(3).max(6).optional(), sourceId: SLUG
}).strict();

/** basis says what one amount pays for; covers says what is inside it. A per-year figure is never a programme total. */
const Fee = z.object({
  id: SLUG, college: SLUG, programmes: z.array(SLUG).min(1).optional(), // omitted: every programme on that route
  route: z.enum(keys(ROUTES)), candidate: z.string().min(3).optional(),
  academicYear: z.string().regex(/^\d{4}-\d{2}$/),
  basis: z.enum(['per-year', 'per-semester', 'first-year', 'first-semester', 'one-time']),
  amount: RUPEES.optional(), amountMax: RUPEES.optional(), schedule: z.array(RUPEES).min(2).max(6).optional(),
  covers: z.enum(['tuition', 'tuition-and-fees', 'fees-only', 'hostel', 'unspecified']),
  includes: z.string().optional(), excludes: z.string().optional(), note: z.string().optional(),
  status: z.enum(['official', 'provisional', 'estimate']),
  sourceId: SLUG, verifiedOn: DATE, validUntil: DATE // required: fees are volatile (§10.4.1)
}).strict()
  .refine(f => (f.amount === undefined) !== (f.schedule === undefined), 'give exactly one of amount or schedule')
  .refine(f => f.amountMax === undefined || (f.amount !== undefined && f.amountMax > f.amount), 'amountMax must be above amount')
  .refine(f => !f.schedule || f.basis === 'per-year' || f.basis === 'per-semester', 'a schedule needs a per-year or per-semester basis');

export type Source = z.infer<typeof Source>;
export type College = z.infer<typeof College>;
export type Programme = z.infer<typeof Programme>;
export type Fee = z.infer<typeof Fee>;
export interface Catalogue { sources: Source[]; colleges: College[]; programmes: Programme[]; fees: Fee[] }

/** Parses every record and checks cross-references; throws one error listing every problem. */
export function validate(raw: { sources: unknown[]; colleges: unknown[]; programmes: unknown[]; fees: unknown[] }): Catalogue {
  const problems: string[] = [];
  const parse = <T>(schema: z.ZodType<T>, list: unknown[], kind: string, key: (x: any) => string) => list.flatMap((x: any, i) => {
    const r = schema.safeParse(x);
    if (r.success) return [r.data];
    problems.push(...r.error.issues.map(e => `${kind} ${key(x) ?? i}: ${e.path.join('.') || '(record)'} ${e.message}`));
    return [];
  });
  const sources = parse(Source, raw.sources, 'source', x => x?.id);
  const colleges = parse(College, raw.colleges, 'college', x => x?.slug);
  const programmes = parse(Programme, raw.programmes, 'programme', x => `${x?.college}/${x?.slug}`);
  const fees = parse(Fee, raw.fees, 'fee', x => x?.id);

  const dupes = (ids: string[], kind: string) => ids.filter((id, i) => ids.indexOf(id) !== i).forEach(id => problems.push(`duplicate ${kind}: ${id}`));
  dupes(sources.map(s => s.id), 'source id'); dupes(sources.map(s => s.url), 'source url');
  dupes(colleges.map(c => c.slug), 'college slug'); dupes(colleges.map(c => c.website), 'college website');
  dupes(programmes.map(p => `${p.college}/${p.slug}`), 'programme'); dupes(fees.map(f => f.id), 'fee id');

  const src = new Set(sources.map(s => s.id)), col = new Map(colleges.map(c => [c.slug, c]));
  const prog = new Map(programmes.map(p => [`${p.college}/${p.slug}`, p]));
  const needSource = (id: string | undefined, where: string) => { if (id && !src.has(id)) problems.push(`${where}: unknown source "${id}"`); };
  for (const c of colleges) {
    [...c.sourceIds, c.feePageSourceId, c.addressSourceId, c.affiliationSourceId, c.establishedSourceId, c.nirf?.sourceId, c.eligibility?.sourceId, ...(c.accreditation ?? []).map(a => a.sourceId), ...(c.notes ?? []).map(n => n.sourceId)]
      .forEach(id => needSource(id, `college ${c.slug}`));
    if (!programmes.some(p => p.college === c.slug)) problems.push(`college ${c.slug}: no programmes`);
  }
  for (const p of programmes) {
    if (!col.has(p.college)) problems.push(`programme ${p.college}/${p.slug}: unknown college`);
    needSource(p.sourceId, `programme ${p.college}/${p.slug}`);
  }
  for (const f of fees) {
    const c = col.get(f.college);
    if (!c) { problems.push(`fee ${f.id}: unknown college "${f.college}"`); continue; }
    if (!c.routes.includes(f.route)) problems.push(`fee ${f.id}: route "${f.route}" is not one of ${c.slug}'s routes`);
    needSource(f.sourceId, `fee ${f.id}`);
    for (const s of f.programmes ?? []) {
      const p = prog.get(`${f.college}/${s}`);
      if (!p) problems.push(`fee ${f.id}: unknown programme "${s}"`);
      else if (f.schedule && f.basis === 'per-year' && p.durationYears && f.schedule.length !== p.durationYears)
        problems.push(`fee ${f.id}: ${f.schedule.length}-year schedule for a ${p.durationYears}-year programme`);
    }
  }
  if (problems.length) throw new Error(`College catalogue is invalid:\n- ${problems.join('\n- ')}`);
  return { sources, colleges, programmes, fees };
}

export const catalogue = validate({ sources: sourcesJson, colleges: collegesJson, programmes: programmesJson, fees: feesJson });

// ---------------- queries shared by every page ----------------
const bySource = new Map(catalogue.sources.map(s => [s.id, s]));
export const source = (id: string) => bySource.get(id)!;
export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const collegePath = (c: College) => `/colleges/${slugify(c.state)}/${c.slug}/`;
export const programmesOf = (slug: string) => catalogue.programmes.filter(p => p.college === slug);
export const engineeringColleges = () => catalogue.colleges.filter(c => c.stream === 'engineering');

export type LiveFee = Fee & { withheld: boolean };
/** A college's fee records; `withheld` ones are inside the freshness lookahead and must not be shown (§10.4). */
export const feesOf = (slug: string, at = BUILD_TIME): LiveFee[] =>
  catalogue.fees.filter(f => f.college === slug).map(f => ({ ...f, withheld: isWithheld(f.validUntil, at) }));

export const inr = (n: number) => '₹' + n.toLocaleString('en-IN');
export const day = (d: string) => new Date(`${d}T00:00:00+05:30`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
const PER = { 'per-year': 'a year', 'per-semester': 'a semester', 'first-year': 'for the first year', 'first-semester': 'for the first semester', 'one-time': 'once' } as const;
export const COVERS = {
  tuition: 'Tuition only', 'tuition-and-fees': 'Tuition and the fees listed', 'fees-only': 'Fees other than tuition',
  hostel: 'Hostel only', unspecified: 'Not itemised by the source'
} as const;
export const STATUS = { official: 'Official', provisional: 'Provisional (official, may change)', estimate: 'Estimate' } as const;

/** Plain-language amount. Only a per-year schedule adds up to a total, and only over the years it lists. */
export function feeText(f: Fee): { amount: string; total?: string; years?: string[] } {
  if (f.schedule) {
    const s = f.schedule, flat = s.every(x => x === s[0]), per = PER[f.basis];
    const years = s.map((x, i) => `Year ${i + 1}: ${inr(x)}${f.basis === 'per-semester' ? ' a semester' : ''}`);
    const amount = flat ? `${inr(s[0])} ${per}`
      : s.slice(2).every(x => x === s[1]) ? `${inr(s[0])} in year 1, then ${inr(s[1])} ${per}`
      : `${inr(s[0])} ${per} in year 1, ${s.every((x, i) => !i || x > s[i - 1]) ? 'rising each year' : 'varying by year'}`;
    const total = f.basis === 'per-year' ? `${inr(s.reduce((a, b) => a + b, 0))} over ${s.length} years` : undefined;
    return { amount, total, years: flat || s.slice(2).every(x => x === s[1]) ? undefined : years }; // only when the amounts really vary
  }
  const a = f.amountMax ? `${inr(f.amount!)} or ${inr(f.amountMax)}` : inr(f.amount!);
  return { amount: `${a} ${PER[f.basis]}` };
}

/** Lowest comparable yearly cost across live records, for sorting and the directory summary; null when none published. */
export function feeFrom(slug: string): { sortKey: number; text: string } | null {
  let best: { sortKey: number; text: string } | null = null;
  for (const f of feesOf(slug)) {
    if (f.withheld || f.covers === 'hostel' || f.covers === 'fees-only') continue;
    const first = f.amount ?? f.schedule![0];
    const key = f.basis === 'per-year' || f.basis === 'first-year' ? first : f.basis === 'per-semester' ? first * 2 : null; // two semesters a year
    if (key === null) continue;
    if (!best || key < best.sortKey) best = { sortKey: key, text: `${inr(first)} ${PER[f.basis]} · ${ROUTES[f.route].label}${f.covers === 'tuition' ? ' · tuition' : ''}` };
  }
  return best;
}

/** Up to n colleges in the same state that share a branch group. Empty when nothing qualifies. */
export function related(c: College, n = 3): College[] {
  const mine = new Set(programmesOf(c.slug).map(p => p.branch));
  return catalogue.colleges
    .filter(o => o.slug !== c.slug && o.stream === c.stream && o.state === c.state && programmesOf(o.slug).some(p => mine.has(p.branch)))
    .slice(0, n);
}

/** Enquiry link carrying page context only (never personal data); the form resolves labels from enquiryContexts(). */
export const enquiryHref = (c: College, p?: Programme, cta = 'college_ask') =>
  `/enquire/?college=${c.slug}${p ? `&course=${p.slug}` : ''}&pathway=${c.stream}&cta=${cta}`;
export const enquiryContexts = () => Object.fromEntries(catalogue.colleges.flatMap(c => [
  [c.slug, c.name],
  ...programmesOf(c.slug).map(p => [`${c.slug}/${p.slug}`, `${c.shortName} · ${p.degree} ${p.name}`])
]));
