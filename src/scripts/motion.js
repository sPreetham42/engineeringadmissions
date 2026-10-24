/* Shared motion runtime — native-first (PRD §13.5): CSS + IntersectionObserver + one rAF loop.
   ES module, bundled by Astro. The <head> inline script sets .js/.motion before first paint (Layout.astro).
   Policy (PRD §13.4): reduced motion → final states; idle motion pausable; low-end devices skip decorative idle.
   ?rm=1 simulates prefers-reduced-motion for review. */
export const M = (() => {
  const root = document.documentElement, body = document.body;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;

  const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
  const simRM = new URLSearchParams(location.search).has('rm');
  const conn = navigator.connection || {};
  const lowEnd = !!(conn.saveData || (navigator.deviceMemory && navigator.deviceMemory <= 4));
  let paused = false;
  try { paused = localStorage.getItem('atlas-paused') === '1'; } catch (e) {}

  const frameFns = [], measureFns = [], policyFns = [];
  let raf = 0;
  const M = {
    $, $$, clamp, lerp, lowEnd,
    reduced: () => mqReduce.matches || simRM,
    isPaused: () => paused || M.reduced(),
    idleAllowed: () => !M.reduced() && !paused && !lowEnd && !document.hidden,
    onFrame: fn => frameFns.push(fn),        // fn(now) returns true to request another frame
    onMeasure: fn => measureFns.push(fn),
    onPolicy: fn => policyFns.push(fn),
    tick: () => { if (!raf) raf = requestAnimationFrame(frame); },
    toast
  };
  function frame(now) {
    raf = 0;
    let again = false;
    for (const f of frameFns) if (f(now)) again = true;
    if (again) M.tick();
  }

  function applyPolicy() {
    root.classList.toggle('motion', !M.reduced());
    root.classList.toggle('paused', M.isPaused());
    $$('[data-motion-toggle]').forEach(b => {
      b.setAttribute('aria-pressed', String(M.isPaused()));
      b.textContent = M.isPaused() ? '▶ Resume motion' : '❚❚ Pause motion';
      b.disabled = M.reduced();
    });
    policyFns.forEach(f => f());
    M.tick();
  }
  $$('[data-motion-toggle]').forEach(b => b.addEventListener('click', () => {
    paused = !paused;
    try { localStorage.setItem('atlas-paused', paused ? '1' : '0'); } catch (e) {}
    applyPolicy();
  }));
  mqReduce.addEventListener('change', applyPolicy);

  // ---- measuring (layout read once per resize, never during a tween) ----
  const measure = () => { measureFns.forEach(f => f()); M.tick(); };
  new ResizeObserver(measure).observe(body);
  if (document.fonts) document.fonts.ready.then(measure);

  // ---- header hide/reveal (M-18) ----
  const hdr = $('header.site');
  let lastY = scrollY;
  M.onFrame(() => {
    const y = scrollY;
    if (hdr && Math.abs(y - lastY) > 6) {
      hdr.classList.toggle('hide', y > lastY && y > 140 && !hdr.contains(document.activeElement));
      lastY = y;
    }
  });

  // ---- scroll rail (M-16) ----
  const rail = $('.rail');
  let sections = [];
  if (rail) {
    const secs = $$('[data-rail]');
    secs.forEach(() => { const s = document.createElement('span'); s.className = 'seg'; s.innerHTML = '<b></b>'; rail.appendChild(s); });
    const now = document.createElement('span'); now.className = 'now'; rail.appendChild(now);
    rail.setAttribute('aria-hidden', 'true');
    M.onMeasure(() => { sections = secs.map(el => ({ el, top: el.getBoundingClientRect().top + scrollY, h: el.offsetHeight })); });
    M.onFrame(() => {
      const mid = scrollY + innerHeight * .5; let cur = 0;
      sections.forEach((s, i) => {
        rail.children[i].firstChild.style.transform = `scaleY(${clamp((mid - s.top) / s.h)})`;
        if (mid >= s.top) cur = i;
      });
      if (sections[cur]) now.textContent = sections[cur].el.dataset.rail;
    });
  }
  addEventListener('scroll', M.tick, { passive: true });
  document.addEventListener('visibilitychange', M.tick);

  // ---- viewport reveals (content is visible without JS; hidden states exist only under .motion) ----
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { threshold: .2 });
  $$('[data-reveal],[data-reveal-lines],[data-in-view]').forEach(el => io.observe(el));

  // ---- toasts (prototype placeholders) ----
  let toastT;
  function toast(msg) {
    const el = $('#toast'); if (!el) return;
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 4200);
  }
  $$('[data-toast]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); toast(a.dataset.toast); closeMenu(); }));

  // ---- mobile menu (M-15) ----
  const menuBtn = $('#menuBtn'), menu = $('#menuPanel');
  function closeMenu(refocus = true) {
    if (!menu || !menu.classList.contains('open')) return;
    menu.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.textContent = 'Menu';
    if (refocus) menuBtn.focus();
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', () => {
      if (menu.classList.contains('open')) return closeMenu();
      menu.classList.add('open'); menuBtn.setAttribute('aria-expanded', 'true'); menuBtn.textContent = 'Close';
      $('a', menu).focus();
    });
    menu.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeMenu();
      if (e.key === 'Tab') { // keep focus inside the open menu
        const f = $$('a', menu).concat(menuBtn), i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    $$('a', menu).forEach(a => a.addEventListener('click', () => { if (!a.dataset.toast) closeMenu(false); }));
  }

  // ---- start ----
  applyPolicy();
  requestAnimationFrame(() => requestAnimationFrame(() => body.classList.add('intro')));
  addEventListener('load', measure);
  window.Motion = M; // signals the head watchdog that the runtime loaded
  return M;
})();
