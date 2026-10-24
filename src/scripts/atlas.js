/* Homepage choreography (PRD §12.1, §13.3): atlas assembly/idle/depth/gravity/flatten (M-02..M-06),
   signal scanner (M-08), route switch (M-09), method progress + stamp (M-12, M-27). */
import { M } from './motion.js';
(() => {
  if (!document.querySelector('#atlas')) return;
  const { $, $$, clamp, lerp } = M;

  // ---------- Atlas geometry (SVG viewBox -30 -30 660 660, centre 300,300) ----------
  const C = 300, VB = 660, VBMIN = -30;
  const rings = [
    { el: $('#r1'), r: 112, amp: .035, seed: 1.1 },
    { el: $('#r2'), r: 182, amp: .028, seed: 2.6 },
    { el: $('#r3'), r: 248, amp: .022, seed: 4.2 }
  ];
  function blob(R, amp, seed, t) {
    let d = ''; const N = 84;
    for (let i = 0; i <= N; i++) {
      const a = i / N * Math.PI * 2;
      const k = 1 + amp * (0.6 * Math.sin(3 * a + seed + t * 0.00055) + 0.4 * Math.sin(5 * a - seed * 1.7 - t * 0.0004));
      d += (i ? 'L' : 'M') + (C + R * k * Math.cos(a)).toFixed(1) + ' ' + (C + R * k * Math.sin(a)).toFixed(1);
    }
    return d + 'Z';
  }

  // ---------- Nodes (real links in the HTML; JS only positions them) ----------
  const DEF = {
    eng: { ang: -48, sp: .00031, ph: 0, depth: 10 },
    med: { ang: 22, sp: .00024, ph: 1.7, depth: 12 },
    col: { ang: 172, sp: .00028, ph: 3.1, depth: 8 },
    ask: { ang: -132, sp: .00035, ph: 4.4, depth: 11 }
  };
  // relevance per stream: drives gravity (M-05). Never a recommendation, only proximity.
  const REL = { eng: { eng: 1, med: .25, col: .85, ask: .6 }, med: { eng: .25, med: 1, col: .7, ask: .6 }, exp: { eng: .7, med: .7, col: .5, ask: 1 } };
  const NS = 'http://www.w3.org/2000/svg', nodesEl = $('#nodes');
  const nodes = $$('.node', nodesEl).map(el => {
    const id = el.dataset.id, sp = document.createElementNS(NS, 'line');
    sp.setAttribute('class', 'spoke'); $('#spokes').appendChild(sp);
    ['mouseenter', 'focus'].forEach(ev => el.addEventListener(ev, () => { sp.classList.add('hot'); M.tick(); }));
    ['mouseleave', 'blur'].forEach(ev => el.addEventListener(ev, () => { sp.classList.remove('hot'); M.tick(); }));
    return { id, el, spoke: sp, ring: 182, ...DEF[id], rel: REL.eng[id], relT: REL.eng[id], px: 0, py: 0 };
  });

  // ---------- Stage gravity (M-05) ----------
  let handA = -60, handT = -60;
  function applyGravity(ghost) {
    const s = $('#stream').value, phase = +$('#stg').value;
    nodes.forEach(n => {
      const t = REL[s][n.id];
      if (ghost && !M.reduced() && Math.abs(t - n.relT) > .05) ghostAt(n);
      n.relT = t;
    });
    handT = -90 + phase * 60 + 30;
    if (M.reduced()) { nodes.forEach(n => n.rel = n.relT); handA = handT; }
    M.tick();
  }
  function ghostAt(n) {
    const g = document.createElement('span'); g.className = 'ghost';
    g.style.transform = `translate(${n.px}px,${n.py}px)`;
    nodesEl.appendChild(g);
    g.animate([{ opacity: .8 }, { opacity: 0 }], { duration: 300 }).onfinish = () => g.remove();
  }
  $('#stream').addEventListener('change', () => applyGravity(true));
  $('#stg').addEventListener('change', () => applyGravity(true));
  $('#stageForm').addEventListener('submit', e => {
    e.preventDefault();
    selectTab({ eng: 0, med: 1, exp: 2 }[$('#stream').value]);
    $('#s02').scrollIntoView({ behavior: M.reduced() ? 'auto' : 'smooth' });
  });

  // ---------- Measure ----------
  const sq = $('#stageSq');
  let S = 1, scale = 1, heroH = 1, vh = innerHeight, vw = innerWidth, stepsTop = [], methodTop = 0, methodH = 1;
  M.onMeasure(() => {
    vh = innerHeight; vw = innerWidth;
    S = sq.offsetWidth; scale = S / VB || 1; // 0 before layout (hidden tab) would divide by zero in the spokes
    heroH = $('#top').offsetHeight;
    const m = $('#s03'), mTop = m.getBoundingClientRect().top + scrollY;
    methodTop = mTop; methodH = m.offsetHeight;
    stepsTop = $$('.step', m).map(li => li.getBoundingClientRect().top + scrollY + 24);
    $('#scanner').style.setProperty('--scanH', ($('#scanner').offsetHeight - 70) + 'px');
  });

  // ---------- Pointer depth (M-04) ----------
  const mqHover = matchMedia('(hover: hover) and (pointer: fine)');
  let pxT = 0, pyT = 0, px = 0, py = 0;
  $('#atlas').addEventListener('pointermove', e => {
    if (!mqHover.matches || M.reduced() || M.lowEnd) return;
    const r = sq.getBoundingClientRect();
    pxT = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1);
    pyT = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1);
    M.tick();
  });
  $('#atlas').addEventListener('pointerleave', () => { pxT = 0; pyT = 0; M.tick(); });

  let heroVisible = true;
  new IntersectionObserver(es => { heroVisible = es[0].isIntersecting; M.tick(); }).observe($('#top'));

  function resetTransforms() {
    ['#heroCopy', '#atlas', '#stageSq', '#core', '.atlas-svg', '#stamp', '#prog'].forEach(s => $(s).style.transform = '');
    $('#flat').removeAttribute('transform'); $('#core').style.opacity = '';
    $('#flatline').style.cssText = '';
    $$('.slabel,.tick').forEach(e => e.style.opacity = '');
  }
  M.onPolicy(() => { if (M.reduced()) { resetTransforms(); applyGravity(false); } });

  // ---------- Frame ----------
  let tFrozen = 0, stampFinal = false;
  const dissolveAt = { ask: 0, col: .15, med: .3, eng: .45 };
  M.onFrame(now => {
    const y = scrollY, rm = M.reduced(), idle = M.idleAllowed() && heroVisible;
    const t = idle ? (tFrozen = now) : tFrozen;
    let again = idle;

    rings.forEach(r => r.el.setAttribute('d', blob(r.r, r.amp, r.seed, rm ? 0 : t)));
    px = lerp(px, pxT, .12); py = lerp(py, pyT, .12);
    if (Math.abs(px - pxT) > .002 || Math.abs(py - pyT) > .002) again = true;
    handA = rm ? handT : lerp(handA, handT, .1);
    if (Math.abs(handA - handT) > .05) again = true;

    // flatten (M-06): rings collapse into the signal line as the hero scrolls away
    const p = rm ? 0 : clamp(y / (heroH * .7));
    const flat = 1 - .96 * p;
    if (!rm) {
      $('#heroCopy').style.transform = p > 0 ? `translate3d(0,${(Math.min(y, heroH * .7) * .24).toFixed(1)}px,0)` : '';
      $('#atlas').style.transform = `translate3d(${vw < 961 ? 0 : (p * 8).toFixed(2)}vw,0,0) scale(${(1 - .24 * p).toFixed(3)})`;
      $('#flat').setAttribute('transform', `translate(300 300) scale(1 ${flat.toFixed(3)}) translate(-300 -300)`);
      const fl = $('#flatline'); fl.style.opacity = clamp((p - .55) / .3); fl.style.transform = `scaleX(${clamp((p - .45) / .4)})`;
      $('.atlas-svg').style.transform = `translate(${(-px * 4).toFixed(2)}px,${(-py * 4).toFixed(2)}px)`;
      const core = $('#core');
      core.style.transform = `translate(${(-px * 14).toFixed(2)}px,${(-py * 14).toFixed(2)}px) scale(${(1 - .7 * p).toFixed(3)}) rotateX(${(py * 3).toFixed(2)}deg) rotateY(${(-px * 3).toFixed(2)}deg)`;
      core.style.opacity = String(1 - clamp(p * 1.3));
      $$('.slabel,.tick').forEach(e => e.style.opacity = String(1 - clamp(p * 1.6)));
    }
    const floatY = idle ? Math.sin(t / 8000 * Math.PI * 2) * 9 : 0;
    sq.style.transform = floatY ? `translateY(${floatY.toFixed(2)}px)` : '';

    nodes.forEach(n => {
      n.rel = rm ? n.relT : lerp(n.rel, n.relT, .14);
      if (Math.abs(n.rel - n.relT) > .002) again = true;
      const drift = idle ? Math.sin(t * n.sp + n.ph) * 6 : 0;       // ±6° only: these are links
      const a = (n.ang + drift) * Math.PI / 180, r = n.ring - 34 * Math.max(0, (n.rel - .5) * 2);
      const sx = C + r * Math.cos(a), syRaw = C + r * Math.sin(a), sy = C + (syRaw - C) * flat;
      const off = rm ? 0 : n.depth;
      n.px = (sx - VBMIN) * scale - px * off; n.py = (sy - VBMIN) * scale - py * off;
      n.el.style.transform = `translate(${n.px.toFixed(1)}px,${n.py.toFixed(1)}px) translate(-50%,-50%)`;
      // a focused node never dissolves: hiding it would drop keyboard focus (mobile focus-scroll flattens the atlas)
      const fade = rm || n.el === document.activeElement ? 1 : 1 - clamp((p - dissolveAt[n.id]) / .2);
      n.el.style.opacity = String(Math.min(fade, .35 + .65 * clamp((n.rel - .3) / .4)));
      n.el.style.visibility = fade < .02 ? 'hidden' : '';
      n.spoke.setAttribute('x1', C); n.spoke.setAttribute('y1', C);
      n.spoke.setAttribute('x2', sx - px * (off - 4) / scale);
      n.spoke.setAttribute('y2', syRaw - py * (off - 4) / scale / Math.max(.04, flat));
      n.spoke.style.opacity = String(fade * (.4 + .6 * n.rel));
    });

    const ha = handA * Math.PI / 180;
    $('#hand').setAttribute('x2', C + 282 * Math.cos(ha)); $('#hand').setAttribute('y2', C + 282 * Math.sin(ha));
    $('#handDot').setAttribute('cx', C + 282 * Math.cos(ha)); $('#handDot').setAttribute('cy', C + 282 * Math.sin(ha));
    const hl = $('#hilite'), ph = (t % 5000) / 5000;
    if (idle && ph < .4) {
      const aa = (-90 + ph / .4 * 120) * Math.PI / 180;
      hl.setAttribute('cx', C + 282 * Math.cos(aa)); hl.setAttribute('cy', C + 282 * Math.sin(aa));
      hl.style.opacity = String(Math.sin(ph / .4 * Math.PI));
    } else hl.style.opacity = '0';

    // method (M-12) + stamp (M-27)
    if (stepsTop.length) {
      const focus = y + vh * .5, last = stepsTop[stepsTop.length - 1];
      if (!rm) $('#prog').style.transform = `scaleY(${clamp((focus - stepsTop[0]) / (last - stepsTop[0]))})`;
      $$('.step').forEach((li, i) => li.classList.toggle('done', focus >= stepsTop[i]));
      const q = clamp((focus - methodTop) / methodH), st = $('#stamp');
      if (!rm) st.style.transform = `scale(${(.86 + .14 * clamp(q * 2)).toFixed(3)}) rotate(${(q * 10).toFixed(2)}deg)`;
      const fin = focus >= last;
      st.classList.toggle('final', fin);
      if (fin && !stampFinal && !rm) { st.classList.remove('press'); void st.offsetWidth; st.classList.add('press'); }
      stampFinal = fin;
    }
    return again;
  });

  // ---------- Stamp geometry ----------
  const ringPath = (cx, r, amp, seed) => {
    let d = '';
    for (let i = 0; i <= 72; i++) {
      const a = i / 72 * Math.PI * 2, k = 1 + amp * Math.sin(4 * a + seed) * Math.cos(7 * a - seed);
      d += (i ? 'L' : 'M') + (cx + r * k * Math.cos(a)).toFixed(1) + ' ' + (cx + r * k * Math.sin(a)).toFixed(1);
    }
    return d + 'Z';
  };
  $('#stampRim').setAttribute('d', ringPath(150, 140, .018, .7));
  $('#stampRim2').setAttribute('d', ringPath(150, 92, .03, 2.1));

  // ---------- Signal scanner: annotation ↔ claim linking (M-08) ----------
  $$('#scanner [data-k]').forEach(el => {
    const pair = () => $$(`#scanner [data-k="${el.dataset.k}"]`);
    ['mouseenter', 'focusin'].forEach(ev => el.addEventListener(ev, () => pair().forEach(x => x.classList.add('linked'))));
    ['mouseleave', 'focusout'].forEach(ev => el.addEventListener(ev, () => pair().forEach(x => x.classList.remove('linked'))));
  });
  const ioScan = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); ioScan.unobserve(e.target); }
  }), { threshold: .4 });
  ioScan.observe($('#scanner'));

  // ---------- Route switch (M-09), ARIA tabs ----------
  const tabs = $$('[role="tab"]'), panels = $$('[role="tabpanel"]');
  const ORB = ['', 'med', 'exp'], FLOOD = ['var(--blue)', 'var(--yellow)', 'var(--mint)'];
  let cur = 0, running = [];
  function show(i) {
    panels.forEach((p, k) => p.hidden = k !== i);
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    $('#orb').className = 'orb ' + ORB[i]; $('#floodFill').style.background = FLOOD[i];
  }
  function selectTab(i, focusTab) {
    if (i == null || i === cur) { if (focusTab) tabs[i].focus(); return; }
    const prev = cur; cur = i;
    running.forEach(a => a.cancel()); running = [];
    panels.forEach((p, k) => { p.getAnimations({ subtree: true }).forEach(a => a.cancel()); p.hidden = k !== prev; });
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    if (focusTab) tabs[i].focus();
    const oldP = panels[prev], newP = panels[i], orb = $('#orb'), fill = $('#floodFill');
    if (M.reduced()) {
      show(i);
      running.push(newP.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 }));
      return;
    }
    const k = i === 1 ? 1.3 : 1;                               // medical: measured temperament
    const ease = i === 1 ? 'cubic-bezier(.4,0,.2,1)' : 'cubic-bezier(.22,.8,.2,1)';
    const add = a => (running.push(a), a);
    add(orb.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(.6) scaleY(.92)' }], { duration: 180 * k, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }));
    $$('#flood .dot').forEach((d, n) => add(d.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(40px)', opacity: .2 }, { transform: 'translateX(0)', opacity: 1 }], { duration: 420 * k, delay: n * 40, easing: ease })));
    const out = add(oldP.animate([{ opacity: 1 }, { opacity: .35, transform: 'translateX(-10px)' }], { duration: 160 * k, easing: 'ease-in', fill: 'forwards' }));
    out.onfinish = () => {
      out.cancel(); oldP.hidden = true; newP.hidden = false;
      fill.style.background = FLOOD[i];
      add(fill.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 300 * k, easing: 'linear' }));
      orb.className = 'orb ' + ORB[i];
      add(orb.animate([
        { transform: 'scaleX(.6) scaleY(.92)', borderRadius: '50%' },
        { transform: 'scale(1.06)', borderRadius: '40% 60% 55% 45%/48% 42% 58% 52%', offset: .7 },
        { transform: 'scale(1)', borderRadius: '46% 54% 50% 50%/52% 46% 54% 48%' }], { duration: 420 * k, easing: 'cubic-bezier(.34,1.36,.64,1)', fill: 'forwards' }));
      let d0 = 60 * k;
      const scope = $('.scope', newP);
      if (scope) { add(scope.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 300 * k, easing: ease, fill: 'both' })); d0 += 220; }
      $$('h3 .line>span', newP).forEach((s, n) => add(s.animate([{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 420 * k, delay: d0 + n * 100, easing: ease, fill: 'both' })));
      add($('p', newP).animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 360 * k, delay: d0 + 160, easing: ease, fill: 'both' }));
      add($('.entities', newP).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 * k, delay: d0 + 200, fill: 'both' }));
      $$('.check li', newP).forEach((li, n) => add(li.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300 * k, delay: d0 + 220 + n * 80, easing: ease, fill: 'both' })));
      add($('.cta-arrow .arr', newP).animate([{ transform: 'translateX(0)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 360, delay: d0 + 420, easing: ease }));
    };
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectTab(i));
    t.addEventListener('keydown', e => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (step) { e.preventDefault(); selectTab((cur + step + 3) % 3, true); }
      if (e.key === 'Home') { e.preventDefault(); selectTab(0, true); }
      if (e.key === 'End') { e.preventDefault(); selectTab(2, true); }
    });
  });
  // header links are "/?route=…#s02" so they work from any page; here they switch in place instead of reloading
  $$('[data-route]').forEach(a => a.addEventListener('click', e => {
    if (new URL(a.href, location.href).pathname !== location.pathname) return;
    e.preventDefault();
    selectTab(+a.dataset.route);
    $('#s02').scrollIntoView({ behavior: M.reduced() ? 'auto' : 'smooth' });
  }));

  // deep link from other pages: index.html?route=med#s02
  const ROUTES = { eng: 0, med: 1, exp: 2 }, initial = ROUTES[new URLSearchParams(location.search).get('route')] ?? 0;
  cur = initial; show(initial);
  applyGravity(false);

  // ?shot=<name>: freeze a named state for frame capture (MOTION.md self-check)
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot) setTimeout(() => {
    if (shot === 'flatten') scrollTo({ top: heroH * .42, behavior: 'instant' });
    if (shot === 'scanner') { $('#s01').scrollIntoView({ behavior: 'instant' }); scrollBy({ top: 60, behavior: 'instant' }); }
    if (shot === 'routes') $('#s02').scrollIntoView({ behavior: 'instant' });
    if (shot === 'method') scrollTo({ top: stepsTop[2] - vh * .5, behavior: 'instant' });
  }, 2200);
})();
