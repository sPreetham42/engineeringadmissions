import { describe, expect, it } from 'vitest';
import { expiresAt, isWithheld } from '../../src/lib/freshness';

// validUntil 2027-07-31 → valid until 2027-07-31T23:59:59.999+05:30 (PRD §10.4)
const expiry = expiresAt('2027-07-31').getTime();
const hoursBefore = (h: number) => new Date(expiry - h * 3_600_000);

describe('freshness lookahead (48 h)', () => {
  it('shows a value 49 h before expiry', () => expect(isWithheld('2027-07-31', hoursBefore(49))).toBe(false));
  it('still shows it exactly 48 h before (boundary is strict)', () => expect(isWithheld('2027-07-31', hoursBefore(48))).toBe(false));
  it('withholds it 47 h before expiry', () => expect(isWithheld('2027-07-31', hoursBefore(47))).toBe(true));
  it('withholds an expired value', () => expect(isWithheld('2027-07-31', hoursBefore(-1))).toBe(true));
  it('ends the day in IST, not UTC', () => expect(expiresAt('2027-07-31').toISOString()).toBe('2027-07-31T18:29:59.999Z'));
  it.each(['31-07-2027', '2027-7-31', '2027-02-30x', ''])('rejects malformed "%s"', v => {
    expect(() => expiresAt(v)).toThrow();
  });
});
