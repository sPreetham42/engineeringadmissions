/* College directory (PRD §12.3, M-22). Filtering, sorting and URL state come from src/lib/discover.ts, the same
   code the unit tests cover. The list is complete in the HTML, so without JS nothing is hidden. */
import { apply, counts, readQuery, writeQuery, FACETS, EMPTY } from '../lib/discover';
import { M, gsap } from './motion.js';
let Flip = null; // loaded on first use of the filters, keeping it out of the page's initial JS budget (OD-08)

const form = document.getElementById('filters');
if (form) init(form);

function init(form) {
  const list = document.getElementById('list'), empty = document.getElementById('empty'), count = document.getElementById('count');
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
  toForm();
  render(false);

  const loadFlip = () => { if (!Flip && !M.reduced()) import('gsap/Flip').then(m => { gsap.registerPlugin(m.Flip); Flip = m.Flip; }); };
  form.addEventListener('focusin', loadFlip, { once: true });
  form.addEventListener('pointerenter', loadFlip, { once: true });
  const onChange = () => { q = fromForm(); render(true); };
  form.addEventListener('input', e => { if (e.target === form.elements.q) onChange(); });
  form.addEventListener('change', onChange);
  form.addEventListener('submit', e => { e.preventDefault(); onChange(); });
  document.querySelectorAll('[data-clear]').forEach(b => b.addEventListener('click', () => {
    q = { ...EMPTY }; toForm(); render(true); form.elements.q.focus();
  }));

  function fromForm() {
    return readQuery(new URLSearchParams(new FormData(form)));
  }
  function toForm() {
    form.elements.q.value = q.q;
    for (const f of FACETS) selects[f].value = q[f];
    form.elements.sort.value = q.sort;
  }

  function render(animate) {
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
    const url = location.pathname + writeQuery(q);
    if (url !== location.pathname + location.search) history.replaceState(null, '', url);
    if (flip) Flip.from(flip, {
      duration: M.T.short, ease: 'atlas-move', stagger: i => Math.min(i, 7) * .07, // a beat apart; never more than 8 (MOTION.md §3)
      onEnter: entering => gsap.fromTo(entering, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: M.T.short, clearProps: 'opacity,transform' })
    });
  }
}
