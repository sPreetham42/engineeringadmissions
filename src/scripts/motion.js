/* Shared motion runtime (PRD §13.5, OD-08): GSAP + ScrollTrigger + SplitText, every value read from tokens.css (MOTION.md).
   ES module, bundled by Astro. The <head> inline script sets .js/.motion before first paint (Layout.astro).
   Policy (PRD §13.4): reduced motion → final states; idle motion pausable; low-end devices skip decorative idle.
   ?rm=1 simulates prefers-reduced-motion for review. */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
export { gsap, ScrollTrigger };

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

  // MOTION.md curves → named GSAP eases (GSAP's own named eases are never used). Durations in seconds.
  // Read from <body> so the medical hub's measured overrides (×1.3, measured curve) apply automatically.
  const tok = (n, el = root) => getComputedStyle(el).getPropertyValue(n).trim();
  [['atlas-out', '--ease'], ['atlas-move', '--ease-io'], ['atlas-organic', '--ease-org'], ['atlas-measured', '--ease-measured']]
    .forEach(([name, t]) => CustomEase.create(name, tok(t).match(/[\d.]+/g).join(',')));
  const measured = body.dataset.pageType === 'hub_medical';
  const T = Object.fromEntries(['micro', 'short', 'medium', 'expressive'].map(k => [k, parseFloat(tok('--t-' + k, body)) / 1000]));
  gsap.defaults({ ease: measured ? 'atlas-measured' : 'atlas-out', duration: T.medium });
  const mm = gsap.matchMedia();

  const frameFns = [], measureFns = [], policyFns = [];
  let raf = 0;
  const M = {
    $, $$, clamp, lerp, lowEnd, T, measured,
    SCRUB: .3,                               // MOTION.md §3: scrubbed moves trail the scroll by 300 ms
    START: 'top 80%',                        // MOTION.md §3: reveals start at 80% of the viewport
    reduced: () => mqReduce.matches || simRM,
    isPaused: () => paused || M.reduced(),
    idleAllowed: () => !M.reduced() && !paused && !lowEnd && !document.hidden,
    // fn runs only while motion is allowed; everything it creates reverts if reduced motion switches on
    whenMotion: fn => mm.add('(prefers-reduced-motion: no-preference)', ctx => { if (!simRM) return fn(ctx); }),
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
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  const measure = () => { measureFns.forEach(f => f()); M.tick(); };
  new ResizeObserver(measure).observe(body);
  // triggers created before a pin further up (the method journey) must refresh after it, so sort into page order first
  const resort = () => { ScrollTrigger.sort(); ScrollTrigger.refresh(); };
  fontsReady.then(() => { measure(); resort(); });

  // ---- header hide/reveal (M-18) ----
  const hdr = $('header.site');
  if (hdr) ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s =>
    hdr.classList.toggle('hide', s.direction > 0 && s.scroll() > 140 && !hdr.contains(document.activeElement)) });

  // ---- scroll rail (M-16): each segment fills while its section crosses the middle of the viewport ----
  const rail = $('.rail');
  if (rail) {
    const now = document.createElement('span'); now.className = 'now';
    $$('[data-rail]').forEach(el => {
      const seg = document.createElement('span'); seg.className = 'seg'; seg.innerHTML = '<b></b>'; rail.appendChild(seg);
      gsap.to(seg.firstChild, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 50%', end: 'bottom 50%', scrub: M.reduced() || M.SCRUB,
        onToggle: s => { if (s.isActive) now.textContent = el.dataset.rail; } } });
    });
    rail.appendChild(now); now.textContent = $('[data-rail]')?.dataset.rail || '';
    rail.setAttribute('aria-hidden', 'true');
  }
  document.addEventListener('visibilitychange', M.tick);

  // ---- viewport reveals (MOTION.md §3–4). Content is in the HTML at its final state; start states exist only under .motion ----
  // Headings rise line by line through a mask, 110 ms apart (medical: opacity only, no directional entrances).
  // A block (a [data-reveal] holding a label or heading) plays its children in order: label rule, heading lines, then copy.
  const delay = el => (parseFloat(el.style.getPropertyValue('--d')) || 0) / 1000;
  const lift = px => (measured ? 0 : px);
  const isHead = el => el.matches('h2,h3,.reveal-lines');
  const labelled = new WeakSet();            // labels a block already draws
  const isBlock = el => [...el.children].some(k => isHead(k) || k.matches('.label'));
  function lines(tl, el, at, after) {          // returns the start time of the last line
    let spans;
    if (el.matches('.reveal-lines')) spans = $$('.line>span', el);
    else { const split = SplitText.create(el, { type: 'lines', mask: 'lines', aria: 'auto' }); spans = split.lines; after.push(() => split.revert()); }
    spans.forEach((s, i) => {
      const t = at + (s.style.getPropertyValue('--d') ? delay(s) : i * .11);
      // y:0 too: GSAP would otherwise parse the CSS start state (translateY 105%) as px and stack it
      tl.fromTo(s, { opacity: measured ? 0 : 1, y: 0, yPercent: measured ? 0 : 105 }, { opacity: 1, yPercent: 0, duration: T.expressive }, t);
    });
    return at + (spans.length - 1) * .11;
  }
  function reveal(el) {
    const after = [];
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: M.START, once: true },
      onStart: () => el.classList.add('is-in'),
      onComplete: () => { after.forEach(f => f()); gsap.set(el, { clearProps: 'opacity,transform' }); } });
    let t = delay(el);
    if (isHead(el)) { gsap.set(el, { opacity: 1 }); lines(tl, el, t, after); }
    else if (isBlock(el)) {
      gsap.set(el, { opacity: 1 });
      [...el.children].forEach((k, i) => {
        if (k.matches('.label')) labelled.add(k), tl.fromTo(k, { '--rule': 0, opacity: 0 }, { '--rule': 1, opacity: 1 }, t);
        else if (isHead(k)) t = lines(tl, k, t, after);
        else tl.fromTo(k, { opacity: 0, y: lift(14) }, { opacity: 1, y: 0 }, t);
        if (i < 7) t += .08;                   // a beat apart; never more than 8, the rest arrive together
      });
    }
    else tl.fromTo(el, { opacity: 0, y: lift(20) }, { opacity: 1, y: 0 }, t);
  }
  M.whenMotion(ctx => {
    fontsReady.then(ctx.add('reveals', () => {
      // a reveal nested in another rides with its ancestor
      $$('[data-reveal],[data-reveal-lines]').filter(el => !el.parentElement.closest('[data-reveal]')).forEach(reveal);
      // labels that aren't part of a block still draw their rule as they arrive
      $$('.label:not([data-intro])').filter(l => !labelled.has(l)).forEach(l =>
        gsap.fromTo(l, { '--rule': 0 }, { '--rule': 1, scrollTrigger: { trigger: l, start: M.START, once: true } }));
      // the signal line draws down each section as it scrolls past
      $$('.signal').forEach(s => gsap.fromTo(s, { scaleY: 0 }, { scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: s.parentElement, start: 'top 80%', end: 'bottom 80%', scrub: M.SCRUB } }));
      resort();
    }));
  });
  $$('[data-in-view]').forEach(el => ScrollTrigger.create({ trigger: el, start: M.START, once: true, onEnter: () => el.classList.add('is-in') }));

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
  addEventListener('load', () => { measure(); resort(); });
  window.Motion = M; // signals the head watchdog that the runtime loaded
  return M;
})();
