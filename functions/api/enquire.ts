/* POST /api/enquire — Cloudflare Pages Function (PRD §15.5.2).
   Turnstile → honeypot/rate limit → validate → PRIMARY lead store → SECONDARY email → outcome.
   The user sees "Received" only if at least one channel confirmed. No personal data is logged. */
import { validate, refId, type Lead } from '../../src/lib/enquiry';

export interface Env {
  TURNSTILE_SECRET_KEY?: string;
  LEAD_WEBHOOK_URL?: string;      // Apps Script web app (ops/apps-script/lead-store.gs) or CRM
  LEAD_WEBHOOK_SECRET?: string;
  RESEND_API_KEY?: string;
  NOTIFY_TO?: string;
  NOTIFY_FROM?: string;
  SYNTHETIC_TOKEN?: string;       // daily synthetic test bypasses Turnstile with this header value
  ENQUIRY_LIMITER?: { limit(o: { key: string }): Promise<{ success: boolean }> }; // Cloudflare rate-limiting binding
}
export interface Deps { fetch: typeof fetch; sleep: (ms: number) => Promise<void>; log: (line: Record<string, unknown>) => void }
const defaultDeps: Deps = { fetch: (...a) => fetch(...a), sleep: ms => new Promise(r => setTimeout(r, ms)), log: l => console.log(JSON.stringify(l)) };

const ATTEMPT_TIMEOUT_MS = 3000;
const BACKOFF_MS = [500, 1500];

export const onRequestPost = (ctx: { request: Request; env: Env }) => handle(ctx.request, ctx.env);
export const onRequestGet = (ctx: { request: Request; env: Env }) => {
  // health mode (uptime monitor): configuration only, never touches the channels
  const e = ctx.env;
  return json(200, { ok: true, configured: { turnstile: !!e.TURNSTILE_SECRET_KEY, leadStore: !!e.LEAD_WEBHOOK_URL, email: !!(e.RESEND_API_KEY && e.NOTIFY_TO && e.NOTIFY_FROM) } });
};

export async function handle(request: Request, env: Env, deps: Deps = defaultDeps): Promise<Response> {
  const started = Date.now();
  const wantsHtml = !(request.headers.get('accept') ?? '').includes('application/json');
  const input = await readBody(request);
  if (!input) return fail(wantsHtml, 400, 'bad_request');

  // honeypot: real people never see this field
  if (typeof input.website === 'string' && input.website.trim()) return fail(wantsHtml, 400, 'bad_request');

  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
  if (env.ENQUIRY_LIMITER) {
    const { success } = await env.ENQUIRY_LIMITER.limit({ key: ip });
    if (!success) return fail(wantsHtml, 429, 'rate_limited');
  }

  const synthetic = !!env.SYNTHETIC_TOKEN && request.headers.get('x-synthetic-token') === env.SYNTHETIC_TOKEN;
  if (!synthetic && !(await turnstileOk(String(input['cf-turnstile-response'] ?? ''), ip, String(input.idempotencyKey ?? ''), env, deps)))
    return fail(wantsHtml, 403, 'verification_failed');

  const result = validate(input);
  if (!result.ok) return wantsHtml ? fail(true, 422, 'invalid') : json(422, { error: 'invalid', errors: result.errors });

  const lead = result.value;
  const ref = refId(lead.idempotencyKey);
  const receivedAt = new Date().toISOString();

  const primary = await withRetry(() => postLead(lead, ref, receivedAt, synthetic, env, deps), deps);
  const email = await withRetry(() => sendEmail(lead, ref, receivedAt, synthetic, primary.ok, env, deps), deps);

  deps.log({ evt: 'enquiry', ref, primary: primary.status, email: email.status, synthetic, ms: Date.now() - started });

  if (!primary.ok && !email.ok) return fail(wantsHtml, 503, 'not_saved');
  if (wantsHtml) return redirect(`/enquire/thank-you/?ref=${ref}&scope=${lead.scope}`);
  return json(200, { ok: true, ref, scope: lead.scope });
}

async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  const type = request.headers.get('content-type') ?? '';
  try {
    if (type.includes('application/json')) {
      const body = await request.json();
      return body && typeof body === 'object' ? (body as Record<string, unknown>) : null;
    }
    if (type.includes('form')) {
      const fd = await request.formData();
      const out: Record<string, unknown> = {};
      for (const [k, v] of fd) if (typeof v === 'string') out[k] = v;
      if (typeof out.utm === 'string') { try { out.utm = JSON.parse(out.utm as string); } catch { delete out.utm; } }
      return out;
    }
  } catch { /* malformed body */ }
  return null;
}

async function turnstileOk(token: string, ip: string, idempotencyKey: string, env: Env, deps: Deps) {
  if (!token || !env.TURNSTILE_SECRET_KEY) return false;
  const body = new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token, remoteip: ip });
  if (idempotencyKey) body.set('idempotency_key', idempotencyKey); // lets a native-POST retry re-verify the same token
  try {
    const r = await deps.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body, signal: AbortSignal.timeout(ATTEMPT_TIMEOUT_MS) });
    const data = (await r.json()) as { success?: boolean };
    return data.success === true;
  } catch { return false; }
}

type Outcome = { ok: boolean; status: 'ok' | 'fail' | 'skip' };

async function withRetry(op: () => Promise<Outcome>, deps: Deps): Promise<Outcome> {
  let last: Outcome = { ok: false, status: 'fail' };
  for (let i = 0; i < 2; i++) {
    last = await op().catch(() => ({ ok: false, status: 'fail' as const }));
    if (last.ok || last.status === 'skip') return last;
    if (i === 0) await deps.sleep(BACKOFF_MS[0]);
  }
  return last;
}

async function postLead(lead: Lead, ref: string, receivedAt: string, test: boolean, env: Env, deps: Deps): Promise<Outcome> {
  if (!env.LEAD_WEBHOOK_URL) return { ok: false, status: 'skip' };
  // Apps Script can't read request headers, so the shared secret travels in the body.
  const r = await deps.fetch(env.LEAD_WEBHOOK_URL, {
    method: 'POST', headers: { 'content-type': 'application/json' }, redirect: 'follow',
    body: JSON.stringify({ secret: env.LEAD_WEBHOOK_SECRET ?? '', ref, receivedAt, test, lead }),
    signal: AbortSignal.timeout(ATTEMPT_TIMEOUT_MS)
  });
  if (!r.ok) return { ok: false, status: 'fail' };
  const data = (await r.json().catch(() => ({}))) as { ok?: boolean };
  return data.ok === true ? { ok: true, status: 'ok' } : { ok: false, status: 'fail' };
}

async function sendEmail(lead: Lead, ref: string, receivedAt: string, test: boolean, inSheet: boolean, env: Env, deps: Deps): Promise<Outcome> {
  if (!env.RESEND_API_KEY || !env.NOTIFY_TO || !env.NOTIFY_FROM) return { ok: false, status: 'skip' };
  const subject = `${inSheet ? '' : '[NOT IN SHEET] '}${test ? '[TEST] ' : ''}New enquiry ${ref} · ${lead.pathway} · ${lead.stage}`;
  const r = await deps.fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json', 'idempotency-key': lead.idempotencyKey },
    body: JSON.stringify({ from: env.NOTIFY_FROM, to: env.NOTIFY_TO, subject, text: emailText(lead, ref, receivedAt) }),
    signal: AbortSignal.timeout(ATTEMPT_TIMEOUT_MS)
  });
  return r.ok ? { ok: true, status: 'ok' } : { ok: false, status: 'fail' };
}

export function emailText(lead: Lead, ref: string, receivedAt: string) {
  const rows: [string, unknown][] = [
    ['Reference', ref], ['Received', receivedAt], ['Name', lead.name], ['Phone', lead.phone], ['WhatsApp', lead.whatsapp ? 'yes' : 'no'],
    ['I am a', lead.role], ['18 or older', lead.adult === undefined ? '' : lead.adult ? 'yes' : 'no'],
    ['Guardian', lead.guardianName], ['Guardian phone', lead.guardianPhone], ['Pathway', lead.pathway], ['Stage', lead.stage],
    ['Scope', lead.scope === 'M1' ? 'M1 — official process information only (no personalised medical recommendations)' : 'general'],
    ['Email', lead.email], ['Exam', lead.exam], ['Score / rank', lead.score], ['Preferences', lead.preferences], ['Budget', lead.budget],
    ['Best time', lead.bestTime], ['Message', lead.message], ['About', lead.context], ['Page', lead.sourcePage], ['CTA', lead.ctaId],
    ['Consent version', lead.consentVersion]
  ];
  return rows.filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => `${k}: ${v}`).join('\n');
}

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const redirect = (location: string) => new Response(null, { status: 303, headers: { location, 'cache-control': 'no-store' } });
// HTML (native POST) failures go back to the form with a code only; the browser still holds what was typed
const fail = (html: boolean, status: number, code: string) => (html ? redirect(`/enquire/?error=${code}`) : json(status, { error: code }));
