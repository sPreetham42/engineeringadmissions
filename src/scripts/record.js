/* College record (PRD §12.2, M-23). Each fee table is read like a notice: a mint scan line passes over it and every
   row's status appears as the line crosses it (MOTION.md §4 Scan). The source stamp presses once on arrival (M-27).
   Everything is in its final state without JS or with reduced motion. */
import { M, gsap, ScrollTrigger } from './motion.js';

M.whenMotion(() => {
  for (const block of document.querySelectorAll('.route-fees')) {
    const line = block.querySelector('.scanline');
    if (!line) continue;
    const H = block.offsetHeight, top = block.getBoundingClientRect().top;
    const tl = gsap.timeline({ scrollTrigger: { trigger: block, start: '30% bottom', once: true } });
    tl.fromTo(line, { y: 0, opacity: 1 }, { y: H - 2, duration: .9, ease: 'none', immediateRender: false }) // 900 ms linear; hidden until the scan starts
      .to(line, { opacity: 0, duration: .07, ease: 'none' }, '>-.07');
    for (const cell of block.querySelectorAll('td[data-label="Status"]')) {
      const at = .9 * M.clamp((cell.getBoundingClientRect().top - top) / H);
      tl.fromTo(cell, { opacity: 0 }, { opacity: 1, duration: M.T.short }, at);
    }
  }
  const stamp = document.getElementById('srcStamp');
  if (stamp) ScrollTrigger.create({ trigger: stamp, start: M.START, once: true, onEnter: () => stamp.classList.add('press') });
});
