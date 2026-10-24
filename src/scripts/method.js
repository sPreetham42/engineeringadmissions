/* §03 The method (PRD §12.1.7): pinned journey on desktop (M-28, OD-08), vertical progress below 1240 px (M-12),
   stamp press at the last step (M-27). The coral tip always sits on the focus band; steps fill as it reaches them. */
import { M, gsap, ScrollTrigger } from './motion.js';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
gsap.registerPlugin(DrawSVGPlugin);
(() => {
  const sec = M.$('#s03');
  if (!sec) return;
  const { $, $$ } = M;
  const strip = $('.method', sec), steps = $$('.step', sec), dots = steps.map(li => $('.dot', li));
  const track = $('.track', sec), prog = $('#prog'), stamp = $('#stamp');
  let final = false;
  function last(on) {                         // M-27: the label turns coral and the stamp presses once
    stamp.classList.toggle('final', on);
    if (on && !final && !M.reduced()) { stamp.classList.remove('press'); void stamp.offsetWidth; stamp.classList.add('press'); }
    final = on;
  }
  function mark(i, on) {
    if (steps[i].classList.contains('done') === on) return;
    steps[i].classList.toggle('done', on);
    if (i === steps.length - 1) last(on);
  }

  // reduced motion (or ?rm): static, every step filled, stamp final (PRD M-12 reduced)
  if (M.reduced()) { steps.forEach(li => li.classList.add('done')); last(true); }
  M.onPolicy(() => { if (M.reduced()) { steps.forEach(li => li.classList.add('done')); last(true); } });

  gsap.matchMedia().add({ desk: '(min-width: 1240px)', ok: '(prefers-reduced-motion: no-preference)' }, ctx => {
    if (!ctx.conditions.ok || M.reduced()) return;
    steps.forEach(li => li.classList.remove('done')); last(false);
    gsap.from($$('.rim', stamp), { drawSVG: 0, duration: M.T.expressive, stagger: .11, scrollTrigger: { trigger: stamp, start: M.START, once: true } });

    if (ctx.conditions.desk) {
      sec.classList.add('journey');
      const pad = () => parseFloat(getComputedStyle(sec).paddingLeft);
      const dist = () => Math.max(0, strip.scrollWidth - (sec.clientWidth - 2 * pad()));
      // scroll distance equals travel distance, so the page keeps its native speed (MOTION.md §4 pinned journey).
      // One scrubbed timeline: the strip travels, the coral line grows, and a step fills the moment the line reaches its dot.
      const n = steps.length - 1;
      const tl = gsap.timeline({
        scrollTrigger: { id: 'journey', trigger: sec, pin: true, start: 'top top', end: () => '+=' + dist(), scrub: M.SCRUB, invalidateOnRefresh: true },
        onUpdate: () => { const q = tl.progress(); steps.forEach((_, i) => mark(i, q > 0 && q >= i / n - .001)); }
      });
      tl.to(strip, { x: () => -dist(), ease: 'none' }, 0)
        .fromTo(prog, { scaleX: 0, scaleY: 1 }, { scaleX: 1, ease: 'none' }, 0)
        .fromTo(stamp, { scale: .86, rotate: 0 }, { scale: 1, rotate: 10, ease: 'none' }, 0);
      return () => sec.classList.remove('journey');
    }
    gsap.fromTo(prog, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: track, start: 'top 50%', end: 'bottom 50%', scrub: M.SCRUB } });
    dots.forEach((d, i) => ScrollTrigger.create({ trigger: d, start: 'top 50%', onEnter: () => mark(i, true), onLeaveBack: () => mark(i, false) }));
    gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 50%', end: 'bottom 50%', scrub: M.SCRUB } })
      .fromTo(stamp, { scale: .86 }, { scale: 1, ease: 'none', duration: .5 }, 0)
      .fromTo(stamp, { rotate: 0 }, { rotate: 10, ease: 'none', duration: 1 }, 0);
  });

  // ?shot=method: freeze mid-journey for frame capture (MOTION.md self-check)
  if (new URLSearchParams(location.search).get('shot') === 'method') setTimeout(() => {
    const st = ScrollTrigger.getById('journey');
    scrollTo({ top: st ? st.start + (st.end - st.start) * .6 : dots[2].getBoundingClientRect().top + scrollY - innerHeight * .5, behavior: 'instant' });
  }, 2200);
})();
