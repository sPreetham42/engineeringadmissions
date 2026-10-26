import { describe, expect, it } from 'vitest';
import { normalisePhone, refId, validate } from '../../src/lib/enquiry';

const base = {
  name: 'Asha Rao', phone: '98450 12345', role: 'parent', pathway: 'engineering', stage: 'management',
  consent: 'on', consentVersion: 'draft-2026-10-24', idempotencyKey: '3f1c2a9e-7b4d-4c1e-9a2b-1234567890ab'
};

describe('normalisePhone', () => {
  it.each([
    ['9845012345', '+919845012345'], ['098450 12345', '+919845012345'], ['+91 98450-12345', '+919845012345'],
    ['919845012345', '+919845012345'], ['+1 (415) 555-0100', '+14155550100'], ['+971 50 123 4567', '+971501234567']
  ])('%s → %s', (raw, e164) => expect(normalisePhone(raw)).toBe(e164));
  it.each(['12345', '5845012345', '+91 5845012345', 'call me', '', '+12'])('rejects %s', raw => expect(normalisePhone(raw)).toBeNull());
});

describe('validate (FR-ENQ-01, FR-PRIV-05)', () => {
  it('accepts a minimal parent enquiry and tags scope', () => {
    const r = validate(base);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.phone).toBe('+919845012345');
      expect(r.value.scope).toBe('general');
      expect(r.value.email).toBeUndefined(); // email is optional (OD-05)
    }
  });

  it('tags medical enquiries M1 (FR-MED-02)', () => {
    const r = validate({ ...base, pathway: 'medical' });
    expect(r.ok && r.value.scope).toBe('M1');
  });

  it('requires consent', () => {
    const r = validate({ ...base, consent: undefined });
    expect(!r.ok && r.errors.consent).toBeTruthy();
  });

  it('asks a student whether they are 18 or older', () => {
    const r = validate({ ...base, role: 'student' });
    expect(!r.ok && r.errors.adult).toBeTruthy();
  });

  it('requires a guardian for a student under 18', () => {
    const r = validate({ ...base, role: 'student', adult: 'no' });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors.guardianName).toBeTruthy();
      expect(r.errors.guardianPhone).toBeTruthy();
      expect(r.errors.consent).toBeUndefined();
    }
    const ok = validate({ ...base, role: 'student', adult: 'no', guardianName: 'R. Rao', guardianPhone: '9876543210' });
    expect(ok.ok && ok.value.guardianPhone).toBe('+919876543210');
  });

  it('drops guardian fields for non-students', () => {
    const r = validate({ ...base, guardianName: 'x', guardianPhone: '9876543210' });
    expect(r.ok && r.value.guardianName).toBeUndefined();
  });

  it('validates optional email only when given', () => {
    expect(validate({ ...base, email: 'not-an-email' }).ok).toBe(false);
    expect(validate({ ...base, email: 'asha@example.in' }).ok).toBe(true);
  });

  it('rejects unknown choices and a bad idempotency key', () => {
    const r = validate({ ...base, pathway: 'law', stage: 'x', idempotencyKey: 'short' });
    expect(!r.ok && Object.keys(r.errors).sort()).toEqual(['form', 'pathway', 'stage']);
  });

  it('strips control characters and caps lengths', () => {
    const r = validate({ ...base, name: 'Asha\u0000\nRao', message: 'x'.repeat(5000) });
    expect(r.ok && r.value.name).toBe('Asha Rao');
    expect(r.ok && r.value.message?.length).toBe(1000);
  });

  it('keeps only known utm keys and a slug-shaped college or college/course context', () => {
    const r = validate({ ...base, utm: { utm_source: 'wa', evil: 'x' }, context: 'rv-college-of-engineering' });
    expect(r.ok && r.value.utm).toEqual({ utm_source: 'wa' });
    expect(r.ok && r.value.context).toBe('rv-college-of-engineering');
    const withCourse = validate({ ...base, context: 'rv-college-of-engineering/computer-science-and-engineering' });
    expect(withCourse.ok && withCourse.value.context).toBe('rv-college-of-engineering/computer-science-and-engineering');
    for (const bad of ['a/b/c', '../etc', 'rvce/', 'RVCE', 'a b'])
      expect((validate({ ...base, context: bad }) as any).value.context, bad).toBeUndefined();
    expect(validate({ ...base, context: '<script>' }).ok && (validate({ ...base, context: '<script>' }) as any).value.context).toBeUndefined();
  });

  it('derives a stable reference from the idempotency key', () => {
    expect(refId(base.idempotencyKey)).toBe('ENQ-3F1C2A9E');
  });
});
