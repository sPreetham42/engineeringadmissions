/* College directory (PRD §12.3, M-22). Filtering, sorting and URL state come from src/lib/discover.ts, the same
   code the unit tests cover. The list is complete in the HTML, so without JS nothing is hidden. */
import { apply, counts, readQuery, writeQuery, FACETS, EMPTY } from '../lib/discover';
import { M, gsap, ScrollTrigger } from './motion.js';
let Flip = null; // loaded on first use of the filters, keeping it out of the page's initial JS budget (OD-08)

const form = document.getElementById('filters');
if (form) init(form);

function init(form) {
  const list = document.getElementById('list'), empty = document.getElementById('empty'), count = document.getElementById('count'), active = document.getElementById('active');
  const els = [...list.children];
  const items = els.map(el => ({
    el, slug: el.dataset.slug, name: el.dataset.name, state: el.dataset.state, city: el.dataset.city, type: el.dataset.type,
    branches: el.dataset.branches.split(' ').filter(Boolean), routes: el.dataset.routes.split(' ').filter(Boolean),
    fee: el.dataset.fee ? Number(el.dataset.fee) : null, text: el.dataset.text
  }));
  const selects = Object.fromEntries(FACETS.map(f => [f, form.elements[f]]));
  for (const f of FACETS) for (const o of selects[f].options) o.dataset.label = o.textContent;

  const known = (f, v) => [...selects[f].options].some(o => o.value === v);
  let q = readQuery(new URLSearchParams(location.search));
  for (const f of FACETS) if (q[f] && !known(f, q[f])) q[f] = ''; // a stale shared link never filters to nothing silently
  let entrance = null;

  const loadFlip = () => { if (!Flip && !M.reduced()) import('gsap/Flip').then(m => { gsap.registerPlugin(m.Flip); Flip = m.Flip; }); };
  form.addEventListener('focusin', loadFlip, { once: true });
  form.addEventListener('pointerenter', loadFlip, { once: true });
  const onChange = () => { q = fromForm(); render(true); };
  form.addEventListener('input', e => { if (e.target === form.elements.q) onChange(); });
  form.addEventListener('change', onChange);
  form.addEventListener('submit', e => { e.preventDefault(); onChange(); });
  const set = next => { q = next; toForm(); render(true); };
  document.querySelectorAll('[data-clear]').forEach(b => b.addEventListener('click', () => { set({ ...EMPTY }); form.elements.q.focus(); }));
  const quick = [...document.querySelectorAll('[data-set]')];
  quick.forEach(b => b.addEventListener('click', () => { const [f, v] = b.dataset.set.split('='); set({ ...q, [f]: q[f] === v ? '' : v }); }));
  toForm();
  render(false);

  // entrance: rows rise a beat apart as they arrive (MOTION.md §3); the first filter change ends it for good
  M.whenMotion(() => {
    entrance = gsap.context(() => {
      gsap.set(els, { opacity: 0 });
      ScrollTrigger.batch(els, { start: M.START, once: true, onEnter: batch =>
        gsap.fromTo(batch, { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: i => Math.min(i, 7) * .07, clearProps: 'opacity,transform' }) });
    });
    return () => { entrance?.revert(); entrance = null; };
  });

  function fromForm() {
    return readQuery(new URLSearchParams(new FormData(form)));
  }
  function toForm() {
    form.elements.q.value = q.q;
    for (const f of FACETS) selects[f].value = q[f];
    form.elements.sort.value = q.sort;
  }

  function chips() {
    const on = [['q', q.q && `“${q.q}”`, 'Search'],
      ...FACETS.map(f => [f, q[f] && [...selects[f].options].find(o => o.value === q[f])?.dataset.label, document.querySelector(`label[for="f-${f}"]`).textContent])];
    active.replaceChildren(...on.filter(([, v]) => v).map(([f, v, label]) => {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.className = 'chip on'; b.setAttribute('aria-label', `Remove filter ${label}: ${v}`);
      b.innerHTML = `<span class="mono">${label}</span> `; b.append(v, Object.assign(document.createElement('span'), { ariaHidden: 'true', textContent: ' ✕' }));
      b.addEventListener('click', () => { set({ ...q, [f]: '' }); form.elements.q.focus(); });
      li.append(b); return li;
    }));
    quick.forEach(b => { const [f, v] = b.dataset.set.split('='); b.setAttribute('aria-pressed', String(q[f] === v)); });
  }

  function render(animate) {
    if (animate && entrance) { entrance.revert(); entrance = null; }
    const flip = animate && Flip && !M.reduced() ? Flip.getState(els) : null;
    const shown = apply(items, q), on = new Set(shown);
    for (const it of items) it.el.hidden = !on.has(it);
    for (const it of shown) list.appendChild(it.el); // sort order
    empty.hidden = shown.length > 0;
    count.textContent = shown.length === items.length ? `${items.length} colleges` : `${shown.length} of ${items.length} colleges`;
    for (const f of FACETS) {
      const n = counts(items, q, f);
      for (const o of selects[f].options) if (o.value) {
        const k = n.get(o.value) ?? 0;
        o.textContent = `${o.dataset.label} (${k})`;
        o.disabled = k === 0 && o.value !== q[f];
      }
    }
    document.getElementById('f-clear').disabled = writeQuery(q) === '';
    chips();
    const url = location.pathname + writeQuery(q);
    if (url !== location.pathname + location.search) history.replaceState(null, '', url);
    if (flip) Flip.from(flip, {
      duration: M.T.short, ease: 'atlas-move', stagger: i => Math.min(i, 7) * .07, // a beat apart; never more than 8 (MOTION.md §3)
      onEnter: entering => gsap.fromTo(entering, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: M.T.short, clearProps: 'opacity,transform' })
    });
  }
}
