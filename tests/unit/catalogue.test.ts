import { describe, expect, it } from 'vitest';
import sources from '../../src/data/sources.json';
import colleges from '../../src/data/colleges.json';
import programmes from '../../src/data/programmes.json';
import fees from '../../src/data/fees.json';
import { catalogue, validate, feeText, feeFrom, feesOf, related, enquiryHref, enquiryContexts, collegePath, programmesOf, type Fee } from '../../src/lib/catalogue';

const raw = () => structuredClone({ sources, colleges, programmes, fees }) as any;
const invalid = (mutate: (r: any) => void) => { const r = raw(); mutate(r); return () => validate(r); };

describe('dataset (PRD §10)', () => {
  it('the committed catalogue validates', () => {
    expect(catalogue.colleges.length).toBeGreaterThanOrEqual(12);
    expect(catalogue.programmes.length).toBeGreaterThan(100);
    expect(catalogue.fees.length).toBeGreaterThan(40);
  });

  it('every college links its genuine official domain over https', () => {
    for (const c of catalogue.colleges) {
      const host = new URL(c.website).hostname;
      expect(host, c.slug).toMatch(/\.(ac\.in|edu\.in|edu)$/);
    }
  });

  it('every fee has a source, a verification date and an expiry', () => {
    for (const f of catalogue.fees) {
      expect(catalogue.sources.some(s => s.id === f.sourceId), f.id).toBe(true);
      expect(f.verifiedOn <= f.validUntil, f.id).toBe(true);
    }
  });

  it.each([
    ['duplicate college slug', (r: any) => r.colleges.push({ ...r.colleges[0] }), /duplicate college slug/],
    ['http website', (r: any) => { r.colleges[0].website = 'http://uvce.ac.in/'; }, /https URL/],
    ['malformed source url', (r: any) => { r.sources[0].url = 'not a url'; }, /url/i],
    ['unknown source', (r: any) => { r.fees[0].sourceId = 'nowhere'; }, /unknown source "nowhere"/],
    ['unknown programme', (r: any) => { r.fees[2].programmes = ['underwater-basket-weaving']; }, /unknown programme/],
    ['negative fee', (r: any) => { r.fees[0].amount = -5; }, /amount/],
    ['fractional fee', (r: any) => { r.fees[0].amount = 100.5; }, /amount/],
    ['range upside down', (r: any) => { r.fees[1].amountMax = 1000; }, /amountMax must be above amount/],
    ['missing validUntil', (r: any) => { delete r.fees[0].validUntil; }, /validUntil/],
    ['amount and schedule together', (r: any) => { r.fees[2].amount = 1; }, /exactly one of amount or schedule/],
    ['schedule shorter than programme', (r: any) => { r.fees[2].schedule = r.fees[2].schedule.slice(0, 3); }, /3-year schedule for a 4-year programme/],
    ['route the college does not use', (r: any) => { r.fees[0].route = 'comedk'; }, /not one of uvce-bengaluru's routes/],
    ['unknown field', (r: any) => { r.colleges[0].ranking = 1; }, /Unrecognized key/]
  ])('rejects %s', (_name, mutate, msg) => expect(invalid(mutate)).toThrow(msg));
});

describe('fee display: never a total unless it adds up', () => {
  const base = { id: 'x', college: 'c', route: 'kcet', academicYear: '2026-27', covers: 'tuition', status: 'official', sourceId: 's', verifiedOn: '2026-10-26', validUntil: '2027-06-30' } as const;
  it('per-year amount has no total', () => {
    expect(feeText({ ...base, basis: 'per-year', amount: 120320 } as Fee)).toEqual({ amount: '₹1,20,320 a year' });
  });
  it('range keeps both ends', () => {
    expect(feeText({ ...base, basis: 'per-year', amount: 120320, amountMax: 130320 } as Fee).amount).toBe('₹1,20,320 or ₹1,30,320 a year');
  });
  it('per-year schedule sums only the years it lists', () => {
    const t = feeText({ ...base, basis: 'per-year', schedule: [3600000, 1300000, 1300000, 1300000] } as Fee);
    expect(t.amount).toBe('₹36,00,000 in year 1, then ₹13,00,000 a year');
    expect(t.total).toBe('₹75,00,000 over 4 years');
  });
  it('per-semester schedule is never summed into a total', () => {
    const t = feeText({ ...base, basis: 'per-semester', schedule: [291500, 306000, 321500, 337500] } as Fee);
    expect(t.total).toBeUndefined();
    expect(t.amount).toBe('₹2,91,500 a semester in year 1, rising each year');
    expect(t.years?.[3]).toBe('Year 4: ₹3,37,500 a semester');
  });
  it('first-year and first-semester totals say so', () => {
    expect(feeText({ ...base, basis: 'first-year', amount: 140820 } as Fee).amount).toBe('₹1,40,820 for the first year');
    expect(feeText({ ...base, basis: 'first-semester', amount: 141402 } as Fee).amount).toBe('₹1,41,402 for the first semester');
  });
});

describe('honest gaps and freshness', () => {
  it('colleges without published fees report none (directory shows "confirm with the college")', () => {
    for (const slug of ['dayananda-sagar-college-of-engineering', 'bangalore-institute-of-technology', 'bms-institute-of-technology-and-management', 'dr-ambedkar-institute-of-technology']) {
      expect(feesOf(slug)).toEqual([]);
      expect(feeFrom(slug)).toBeNull();
    }
  });
  it('fees are withheld inside the 48-hour lookahead and drop out of the directory summary', () => {
    const late = new Date('2027-06-29T12:00:00+05:30');
    expect(feesOf('uvce-bengaluru', late).every(f => f.withheld)).toBe(true);
    expect(feesOf('uvce-bengaluru', new Date('2026-10-26')).some(f => f.withheld)).toBe(false);
  });
  it('directory summary ignores hostel and admission fees, and doubles semesters only for comparison', () => {
    expect(feeFrom('bits-pilani')).toEqual({ sortKey: 583000, text: '₹2,91,500 a semester · BITSAT · tuition' });
    expect(feeFrom('uvce-bengaluru')?.text).toBe('₹56,500 a year · KCET');
  });
});

describe('pages and enquiry context', () => {
  const rvce = catalogue.colleges.find(c => c.slug === 'rv-college-of-engineering')!;
  it('stable, readable paths by state', () => {
    expect(collegePath(rvce)).toBe('/colleges/karnataka/rv-college-of-engineering/');
  });
  it('enquiry links carry the college and course, and every context resolves to a label', () => {
    const cse = programmesOf(rvce.slug).find(p => p.slug === 'computer-science-and-engineering')!;
    const href = enquiryHref(rvce, cse);
    expect(href).toBe('/enquire/?college=rv-college-of-engineering&course=computer-science-and-engineering&pathway=engineering&cta=college_ask');
    expect(enquiryContexts()['rv-college-of-engineering/computer-science-and-engineering']).toBe('RVCE · B.E. Computer Science and Engineering');
  });
  it('related colleges share a state and a branch group, and never include the college itself', () => {
    const r = related(rvce);
    expect(r.length).toBeGreaterThan(0);
    for (const o of r) { expect(o.state).toBe(rvce.state); expect(o.slug).not.toBe(rvce.slug); }
    expect(related(catalogue.colleges.find(c => c.slug === 'bits-pilani')!)).toEqual([]); // only college in Rajasthan
  });
});
