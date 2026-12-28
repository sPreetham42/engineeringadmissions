import { describe, expect, it } from 'vitest';
import { BANNED, LAUNCH_ONLY, findViolations } from '../../scripts/lint-content.mjs';

describe('content lint (FR-TRUST-08)', () => {
  it.each([
    'Guaranteed admission in top colleges',
    'We guarantee admission to every student',
    'Book your seat today',
    'Direct admission available',
    'No donation required', // even negated, the word stays out of copy
    'Limited seats left!',
    'We are an independent consultancy', // banned until BM-01 confirms it
    'Management quota as published by the institution', // owner rule: just "seats"
    'Led by Dr. Lohith' // owner rule: the guide is described, never named
  ])('flags "%s"', line => {
    expect(findViolations(line, BANNED)).toHaveLength(1);
  });

  it.each([
    'We never promise a seat.',
    'We do not and cannot guarantee admission, a seat or an outcome.',
    'No one can guarantee a seat.',
    'Seats as published by the institution',
    'Industrial Engineering and Management',
    'Fees are paid only to the institution.',
    '100% placement assistance' // quoted brochure claims are checked by the claims register, not this list
  ])('allows "%s"', line => {
    expect(findViolations(line, BANNED)).toEqual([]);
  });

  it('honours the opt-out marker', () => {
    expect(findViolations('"Direct admission" <!-- lint-allow-claim: brochure quote -->', BANNED)).toEqual([]);
  });

  it('reports line numbers', () => {
    expect(findViolations('ok\nseat booking open', BANNED)).toEqual([{ line: 2, match: 'seat booking' }]);
  });

  it('launch mode catches placeholders and illustrative markers', () => {
    expect(findViolations('[CONSULTANCY NAME] · ◌ illustrative', LAUNCH_ONLY).length).toBeGreaterThanOrEqual(2);
  });
});
