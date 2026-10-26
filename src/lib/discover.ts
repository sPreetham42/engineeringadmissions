/* Directory search, filters, sort and URL state (PRD §12.3). Pure functions: the browser script and the unit
   tests use the same code. Items come from data-* attributes the page renders from the catalogue. */

export interface Item {
  slug: string; name: string; state: string; city: string; type: string;
  branches: string[]; routes: string[]; fee: number | null; text: string; // text: lower-cased search haystack
}
export type Sort = 'name' | 'location' | 'fee';
export interface Query { q: string; state: string; city: string; branch: string; type: string; route: string; sort: Sort }
export type Facet = 'state' | 'city' | 'branch' | 'type' | 'route';

export const FACETS: Facet[] = ['state', 'city', 'branch', 'type', 'route'];
export const SORTS: Record<Sort, string> = { name: 'Name, A to Z', location: 'Location', fee: 'Published fee, lowest first' };
export const EMPTY: Query = { q: '', state: '', city: '', branch: '', type: '', route: '', sort: 'name' };

const norm = (s: string) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Reads a query string; unknown keys and values are ignored, lengths are capped. */
export function readQuery(params: URLSearchParams): Query {
  const get = (k: string) => (params.get(k) ?? '').trim().slice(0, 80);
  const sort = get('sort') as Sort;
  return { q: get('q'), state: get('state'), city: get('city'), branch: get('branch'), type: get('type'), route: get('route'), sort: sort in SORTS ? sort : 'name' };
}

/** Shareable query string: only non-default values, in a stable order. */
export function writeQuery(q: Query): string {
  const p = new URLSearchParams();
  for (const k of ['q', ...FACETS] as const) if (q[k]) p.set(k, q[k]);
  if (q.sort !== 'name') p.set('sort', q.sort);
  const s = p.toString();
  return s ? `?${s}` : '';
}

const has = (item: Item, f: Facet, v: string) =>
  f === 'branch' ? item.branches.includes(v) : f === 'route' ? item.routes.includes(v) : item[f] === v;

/** True when the item passes every filter, optionally ignoring one facet (for that facet's own counts). */
export function matches(item: Item, q: Query, ignore?: Facet): boolean {
  for (const f of FACETS) if (f !== ignore && q[f] && !has(item, f, q[f])) return false;
  return norm(q.q).split(/\s+/).filter(Boolean).every(t => item.text.includes(t));
}

export function apply(items: Item[], q: Query): Item[] {
  const by = (a: Item, b: Item) => a.name.localeCompare(b.name);
  const cmp: Record<Sort, (a: Item, b: Item) => number> = {
    name: by,
    location: (a, b) => a.state.localeCompare(b.state) || a.city.localeCompare(b.city) || by(a, b),
    fee: (a, b) => (a.fee ?? Infinity) - (b.fee ?? Infinity) || by(a, b) // unpublished fees go last
  };
  return items.filter(i => matches(i, q)).sort(cmp[q.sort]);
}

/** Result counts for each value of one facet, given every other active filter. */
export function counts(items: Item[], q: Query, facet: Facet): Map<string, number> {
  const out = new Map<string, number>();
  for (const i of items) if (matches(i, q, facet)) {
    const vals = facet === 'branch' ? i.branches : facet === 'route' ? i.routes : [i[facet]];
    for (const v of vals) out.set(v, (out.get(v) ?? 0) + 1);
  }
  return out;
}

export const haystack = (...parts: string[]) => norm(parts.join(' '));
