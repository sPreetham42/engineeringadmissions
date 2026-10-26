/* Enquiry rules shared by the browser and the server function (PRD §14.3, FR-ENQ-01, FR-PRIV-05).
   One source of truth: the client uses it for instant feedback, the server for the decision. */

export const ROLES = { student: 'Student', parent: 'Parent or guardian', other: 'Other' } as const;
export const PATHWAYS = { engineering: 'Engineering', medical: 'Medical', exploring: 'Still exploring', other_ug: 'Other undergraduate study' } as const;
export const STAGES = {
  class11: 'Class 11', class12: 'Class 12', results: 'Waiting for results', counselling: 'In counselling now',
  management: 'Considering a management-quota seat', graduate: 'Graduate, looking at postgraduate study'
} as const;
export const BEST_TIMES = { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', any: 'Any time' } as const;

export type Role = keyof typeof ROLES;
export type Pathway = keyof typeof PATHWAYS;
export type Stage = keyof typeof STAGES;

export interface Lead {
  name: string; phone: string; whatsapp: boolean; role: Role;
  adult?: boolean; guardianName?: string; guardianPhone?: string;
  pathway: Pathway; stage: Stage; consent: true; consentVersion: string;
  email?: string; exam?: string; score?: string; preferences?: string; budget?: string; bestTime?: string; message?: string;
  context?: string; ctaId?: string; sourcePage?: string; utm?: Record<string, string>;
  idempotencyKey: string; scope: 'M1' | 'general';
}
export type Errors = Partial<Record<string, string>>;
export type Result = { ok: true; value: Lead } | { ok: false; errors: Errors };

/** Fields on step 1 of the two-step form; step 2 is entirely optional. */
export const STEP1 = ['name', 'phone', 'role', 'adult', 'guardianName', 'guardianPhone', 'pathway', 'stage', 'consent'];

const clean = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : '';
const truthy = (v: unknown) => v === true || v === 'true' || v === 'on' || v === 'yes' || v === '1';

/** India-first phone normalisation to E.164. 10-digit Indian mobiles (6–9…) with optional +91/91/0;
 *  anything starting with + is accepted as international (8–15 digits) for NRI families. */
export function normalisePhone(raw: unknown): string | null {
  const s = clean(raw, 40);
  if (!s) return null;
  const digits = s.replace(/[\s\-().]/g, '');
  if (/^\+\d{8,15}$/.test(digits)) {
    if (digits.startsWith('+91')) return /^\+91[6-9]\d{9}$/.test(digits) ? digits : null;
    return digits;
  }
  const m = digits.match(/^(?:0|91)?([6-9]\d{9})$/);
  return m ? `+91${m[1]}` : null;
}

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const KEY = /^[A-Za-z0-9-]{16,64}$/;
const CONTEXT = /^[a-z0-9-]{1,80}(?:\/[a-z0-9-]{1,60})?$/; // college, or college/programme (catalogue slugs)

export function validate(input: Record<string, unknown>): Result {
  const e: Errors = {};
  const name = clean(input.name, 100);
  if (name.length < 2) e.name = 'Please enter your name.';
  const phone = normalisePhone(input.phone);
  if (!phone) e.phone = 'Please enter a 10-digit mobile number, or an international number starting with +.';
  const role = clean(input.role, 20) as Role;
  if (!(role in ROLES)) e.role = 'Please tell us who is enquiring.';

  let adult: boolean | undefined, guardianName: string | undefined, guardianPhone: string | undefined;
  if (role === 'student') {
    const a = clean(input.adult, 5);
    if (a !== 'yes' && a !== 'no') e.adult = 'Please tell us whether you are 18 or older.';
    adult = a === 'yes';
    if (a === 'no') {
      guardianName = clean(input.guardianName, 100);
      if (guardianName.length < 2) e.guardianName = 'Please enter a parent or guardian’s name.';
      guardianPhone = normalisePhone(input.guardianPhone) ?? undefined;
      if (!guardianPhone) e.guardianPhone = 'Please enter a parent or guardian’s phone number.';
    }
  }
  const pathway = clean(input.pathway, 20) as Pathway;
  if (!(pathway in PATHWAYS)) e.pathway = 'Please choose a pathway.';
  const stage = clean(input.stage, 20) as Stage;
  if (!(stage in STAGES)) e.stage = 'Please tell us where you are in the process.';
  if (!truthy(input.consent)) e.consent = role === 'student' && clean(input.adult, 5) === 'no'
    ? 'A parent or guardian needs to agree before we can contact you.'
    : 'Please agree so that we can contact you.';

  const email = clean(input.email, 120);
  if (email && !EMAIL.test(email)) e.email = 'That email address doesn’t look right. It’s optional, so you can also leave it blank.';
  const bestTime = clean(input.bestTime, 20);
  if (bestTime && !(bestTime in BEST_TIMES)) e.bestTime = 'Please choose a time from the list.';

  const idempotencyKey = clean(input.idempotencyKey, 64);
  if (!KEY.test(idempotencyKey)) e.form = 'Something went wrong with the form. Please reload the page and try again.';
  const context = clean(input.context, 141);
  const utm: Record<string, string> = {};
  if (input.utm && typeof input.utm === 'object') {
    for (const [k, v] of Object.entries(input.utm as Record<string, unknown>)) {
      if (/^utm_(source|medium|campaign|term|content)$/.test(k)) utm[k] = clean(v, 80);
    }
  }

  if (Object.keys(e).length) return { ok: false, errors: e };
  const opt = (k: string, max: number) => clean(input[k], max) || undefined;
  return {
    ok: true,
    value: {
      name, phone: phone!, whatsapp: truthy(input.whatsapp), role,
      ...(role === 'student' ? { adult, guardianName, guardianPhone } : {}),
      pathway, stage, consent: true, consentVersion: clean(input.consentVersion, 40) || 'unknown',
      email: email || undefined, exam: opt('exam', 60), score: opt('score', 30), preferences: opt('preferences', 300),
      budget: opt('budget', 60), bestTime: bestTime || undefined, message: opt('message', 1000),
      context: CONTEXT.test(context) ? context : undefined, ctaId: opt('ctaId', 60), sourcePage: opt('sourcePage', 200),
      utm: Object.keys(utm).length ? utm : undefined,
      idempotencyKey, scope: pathway === 'medical' ? 'M1' : 'general'
    }
  };
}

/** Short reference shown to the family, derived from the idempotency key so retries keep the same ref. */
export const refId = (key: string) => 'ENQ-' + key.replace(/-/g, '').slice(0, 8).toUpperCase();
