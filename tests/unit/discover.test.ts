import { describe, expect, it } from 'vitest';
import { apply, counts, readQuery, writeQuery, haystack, EMPTY, type Item } from '../../src/lib/discover';

const item = (slug: string, o: Partial<Item>): Item => ({
  slug, name: slug, state: 'Karnataka', city: 'Bengaluru', type: 'private-college', branches: [], routes: [], fee: null, text: haystack(slug), ...o
});
const items = [
  item('rvce', { name: 'RV College of Engineering', branches: ['computer-science', 'civil'], routes: ['kcet', 'comedk'], fee: 120320, text: haystack('RV College of Engineering RVCE Bengaluru Computer Science') }),
  item('uvce', { name: 'University of Visvesvaraya College of Engineering', type: 'state-university', branches: ['civil'], routes: ['kcet'], fee: 56500, text: haystack('UVCE Bengaluru Civil') }),
  item('sit', { name: 'Siddaganga Institute of Technology', city: 'Tumakuru', branches: ['computer-science'], routes: ['kcet', 'comedk'], fee: 140320, text: haystack('SIT Tumakuru') }),
  item('bits', { name: 'Birla Institute of Technology and Science, Pilani', state: 'Rajasthan', city: 'Pilani', type: 'deemed-university', branches: ['computer-science'], routes: ['bitsat'], text: haystack('BITS Pilani') })
];

describe('directory query', () => {
  it('round-trips through the URL, dropping defaults', () => {
    const q = { ...EMPTY, q: 'cse', state: 'Karnataka', branch: 'civil', sort: 'fee' as const };
    expect(writeQuery(q)).toBe('?q=cse&state=Karnataka&branch=civil&sort=fee');
    expect(readQuery(new URLSearchParams(writeQuery(q)))).toEqual(q);
    expect(writeQuery(EMPTY)).toBe('');
  });
  it('ignores unknown sort values and caps lengths', () => {
    const q = readQuery(new URLSearchParams('sort=price&q=' + 'x'.repeat(500)));
    expect(q.sort).toBe('name');
    expect(q.q.length).toBe(80);
  });
});

describe('filters and search', () => {
  it('every filter changes results', () => {
    expect(apply(items, { ...EMPTY, state: 'Rajasthan' }).map(i => i.slug)).toEqual(['bits']);
    expect(apply(items, { ...EMPTY, city: 'Tumakuru' }).map(i => i.slug)).toEqual(['sit']);
    expect(apply(items, { ...EMPTY, branch: 'civil' }).map(i => i.slug).sort()).toEqual(['rvce', 'uvce']);
    expect(apply(items, { ...EMPTY, type: 'deemed-university' }).map(i => i.slug)).toEqual(['bits']);
    expect(apply(items, { ...EMPTY, route: 'comedk' }).map(i => i.slug).sort()).toEqual(['rvce', 'sit']);
  });
  it('search matches every word, case- and accent-insensitive', () => {
    expect(apply(items, { ...EMPTY, q: 'bengaluru civil' }).map(i => i.slug)).toEqual(['uvce']);
    expect(apply(items, { ...EMPTY, q: 'RVCE' }).map(i => i.slug)).toEqual(['rvce']);
    expect(apply(items, { ...EMPTY, q: 'nowhere' })).toEqual([]);
  });
  it('sorts by name, location, and published fee with unpublished last', () => {
    expect(apply(items, { ...EMPTY, sort: 'fee' }).map(i => i.slug)).toEqual(['uvce', 'rvce', 'sit', 'bits']);
    expect(apply(items, { ...EMPTY, sort: 'location' }).map(i => i.slug)).toEqual(['rvce', 'uvce', 'sit', 'bits']);
    expect(apply(items, EMPTY)[0].slug).toBe('bits');
  });
  it('facet counts follow the other filters but not their own', () => {
    const q = { ...EMPTY, state: 'Karnataka', branch: 'computer-science' };
    expect(counts(items, q, 'state').get('Rajasthan')).toBe(1); // own facet ignored
    expect(counts(items, q, 'city')).toEqual(new Map([['Bengaluru', 1], ['Tumakuru', 1]]));
  });
});
