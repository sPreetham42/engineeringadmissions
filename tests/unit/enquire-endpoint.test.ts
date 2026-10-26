import { describe, expect, it, vi } from 'vitest';
import { handle, emailText, type Deps, type Env } from '../../functions/api/enquire';
import { validate } from '../../src/lib/enquiry';

const KEY = '3f1c2a9e-7b4d-4c1e-9a2b-1234567890ab';
const lead = {
  name: 'Asha Rao', phone: '9845012345', role: 'parent', pathway: 'engineering', stage: 'management',
  consent: true, consentVersion: 'v1', idempotencyKey: KEY, 'cf-turnstile-response': 'tok'
};
const env: Env = {
  TURNSTILE_SECRET_KEY: 's', LEAD_WEBHOOK_URL: 'https://sheet.example/exec', LEAD_WEBHOOK_SECRET: 'shh',
  RESEND_API_KEY: 'rk', NOTIFY_TO: 'owner@example.in', NOTIFY_FROM: 'site@example.in', SYNTHETIC_TOKEN: 'synth'
};

/** Fake network: each service answers from a script of responses (or throws). */
function deps(script: { turnstile?: boolean; sheet?: (number | 'throw')[]; email?: (number | 'throw')[] } = {}) {
  const sheet = [...(script.sheet ?? [200])], email = [...(script.email ?? [200])];
  const logs: Record<string, unknown>[] = [];
  const calls: { url: string; body: string }[] = [];
  const fetchFn = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    const u = String(url);
    calls.push({ url: u, body: String(init?.body ?? '') });
    if (u.includes('siteverify')) return Response.json({ success: script.turnstile ?? true });
    const q = u.includes('sheet') ? sheet : email;
    const next = q.length > 1 ? q.shift()! : q[0];
    if (next === 'throw') throw new Error('network');
    return u.includes('sheet') ? Response.json({ ok: next === 200 }, { status: next }) : new Response('{}', { status: next });
  });
  const d: Deps = { fetch: fetchFn as unknown as typeof fetch, sleep: async () => {}, log: l => logs.push(l) };
  return { d, logs, calls, fetchFn };
}
const post = (body: unknown, accept = 'application/json', headers: Record<string, string> = {}) =>
  new Request('https://site.example/api/enquire', { method: 'POST', headers: { 'content-type': 'application/json', accept, ...headers }, body: JSON.stringify(body) });

describe('POST /api/enquire (PRD §15.5.2)', () => {
  it('both channels OK → 200 with ref and scope', async () => {
    const { d, logs } = deps();
    const r = await handle(post(lead), env, d);
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ok: true, ref: 'ENQ-3F1C2A9E', scope: 'general' });
    expect(logs[0]).toMatchObject({ ref: 'ENQ-3F1C2A9E', primary: 'ok', email: 'ok' });
  });

  it('a college/course enquiry reaches the lead store and the email with its context', async () => {
    const ctx = 'rv-college-of-engineering/computer-science-and-engineering';
    const { d, calls } = deps();
    const r = await handle(post({ ...lead, context: ctx }), env, d);
    expect(r.status).toBe(200);
    expect(JSON.parse(calls.find(c => c.url.includes('sheet'))!.body).lead.context).toBe(ctx);
    expect(JSON.parse(calls.find(c => c.url.includes('resend'))!.body).text).toContain(`About: ${ctx}`);
  });

  it('sheet fails, email OK → 200, email subject flags [NOT IN SHEET]', async () => {
    const { d, calls } = deps({ sheet: [500] });
    const r = await handle(post(lead), env, d);
    expect(r.status).toBe(200);
    const mail = calls.find(c => c.url.includes('resend'))!;
    expect(JSON.parse(mail.body).subject).toMatch(/^\[NOT IN SHEET\] New enquiry ENQ-3F1C2A9E/);
  });

  it('sheet OK, email fails → still 200 (the hourly digest re-notifies)', async () => {
    const { d, logs } = deps({ email: [500] });
    expect((await handle(post(lead), env, d)).status).toBe(200);
    expect(logs[0]).toMatchObject({ primary: 'ok', email: 'fail' });
  });

  it('both fail → 503 and nothing acknowledged', async () => {
    const { d } = deps({ sheet: ['throw'], email: [502] });
    const r = await handle(post(lead), env, d);
    expect(r.status).toBe(503);
    expect(await r.json()).toEqual({ error: 'not_saved' });
  });

  it('retries a channel once before giving up', async () => {
    const { d, calls } = deps({ sheet: [500, 200] });
    expect((await handle(post(lead), env, d)).status).toBe(200);
    expect(calls.filter(c => c.url.includes('sheet'))).toHaveLength(2);
  });

  it('rejects a failed Turnstile check and stores nothing', async () => {
    const { d, calls } = deps({ turnstile: false });
    const r = await handle(post(lead), env, d);
    expect(r.status).toBe(403);
    expect(calls.some(c => c.url.includes('sheet') || c.url.includes('resend'))).toBe(false);
  });

  it('rejects a missing token without calling Turnstile', async () => {
    const { d, fetchFn } = deps();
    expect((await handle(post({ ...lead, 'cf-turnstile-response': '' }), env, d)).status).toBe(403);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('the synthetic test bypasses Turnstile only with the right token, and is marked as a test', async () => {
    const { d, calls } = deps({ turnstile: false });
    expect((await handle(post(lead, 'application/json', { 'x-synthetic-token': 'synth' }), env, d)).status).toBe(200);
    expect(JSON.parse(calls.find(c => c.url.includes('sheet'))!.body).test).toBe(true);
    const wrong = deps({ turnstile: false });
    expect((await handle(post(lead, 'application/json', { 'x-synthetic-token': 'nope' }), env, wrong.d)).status).toBe(403);
  });

  it('honeypot filled → 400', async () => {
    const { d } = deps();
    expect((await handle(post({ ...lead, website: 'http://spam' }), env, d)).status).toBe(400);
  });

  it('returns field errors as 422 JSON', async () => {
    const { d } = deps();
    const r = await handle(post({ ...lead, phone: '123' }), env, d);
    expect(r.status).toBe(422);
    expect((await r.json()).errors.phone).toBeTruthy();
  });

  it('rate limit binding → 429', async () => {
    const { d } = deps();
    const limited = { ...env, ENQUIRY_LIMITER: { limit: async () => ({ success: false }) } };
    expect((await handle(post(lead), limited, d)).status).toBe(429);
  });

  it('native form POST → 303 to thank-you on success, back to the form with a code on failure', async () => {
    const form = new URLSearchParams({ ...lead, consent: 'on' } as Record<string, string>);
    const req = () => new Request('https://site.example/api/enquire', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'text/html' }, body: form });
    const ok = await handle(req(), env, deps().d);
    expect(ok.status).toBe(303);
    expect(ok.headers.get('location')).toBe('/enquire/thank-you/?ref=ENQ-3F1C2A9E&scope=general');
    const bad = await handle(req(), env, deps({ sheet: [500], email: [500] }).d);
    expect(bad.headers.get('location')).toBe('/enquire/?error=not_saved');
  });

  it('logs no personal data', async () => {
    const { d, logs } = deps();
    await handle(post({ ...lead, email: 'asha@example.in', message: 'my rank is 12000' }), env, d);
    const line = JSON.stringify(logs);
    for (const pii of ['Asha', '9845012345', 'asha@example.in', '12000']) expect(line).not.toContain(pii);
  });

  it('medical enquiries carry the M1 scope through to the email', () => {
    const r = validate({ ...lead, pathway: 'medical' });
    if (!r.ok) throw new Error('fixture invalid');
    expect(emailText(r.value, 'ENQ-1', 'now')).toContain('M1 — official process information only');
  });

  it('health mode reports configuration only', async () => {
    const { onRequestGet } = await import('../../functions/api/enquire');
    const r = onRequestGet({ request: new Request('https://x/api/enquire?health=1'), env: { TURNSTILE_SECRET_KEY: 's' } });
    expect(await r.json()).toEqual({ ok: true, configured: { turnstile: true, leadStore: false, email: false } });
  });
});
