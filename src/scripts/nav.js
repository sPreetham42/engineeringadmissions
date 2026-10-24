/* Header mega-panels (FR-NAV-02) and mobile action-bar keyboard handling (FR-NAV-04).
   Toggles are real links to the hubs; JS turns them into disclosure buttons. */
const hoverable = matchMedia('(hover: hover) and (pointer: fine)');
const toggles = [...document.querySelectorAll('[data-mega]')];

function close(t, refocus) {
  const panel = document.getElementById(t.dataset.mega);
  if (panel.hidden) return;
  panel.hidden = true; t.setAttribute('aria-expanded', 'false');
  if (refocus) t.focus();
}
function open(t) {
  toggles.forEach(o => o !== t && close(o));
  document.getElementById(t.dataset.mega).hidden = false;
  t.setAttribute('aria-expanded', 'true');
}

toggles.forEach(t => {
  const panel = document.getElementById(t.dataset.mega);
  t.setAttribute('role', 'button');
  t.setAttribute('aria-expanded', 'false');
  t.setAttribute('aria-controls', panel.id);
  t.addEventListener('click', e => { e.preventDefault(); panel.hidden ? open(t) : close(t); });
  t.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); panel.hidden ? open(t) : close(t); } });
  // hover intent (120 ms) on precise pointers only; click and keyboard always work
  let timer;
  const wrap = t.parentElement;
  wrap.addEventListener('pointerenter', () => { if (hoverable.matches) timer = setTimeout(() => open(t), 120); });
  wrap.addEventListener('pointerleave', () => { clearTimeout(timer); if (hoverable.matches) close(t); });
  wrap.addEventListener('keydown', e => { if (e.key === 'Escape') close(t, true); });
  wrap.addEventListener('focusout', e => { if (!wrap.contains(e.relatedTarget)) close(t); });
});
document.addEventListener('click', e => toggles.forEach(t => { if (!t.parentElement.contains(e.target)) close(t); }));

// hide the action bar while a text field has focus (on-screen keyboard), so it never covers inputs
document.addEventListener('focusin', e => {
  if (e.target.matches('input:not([type=checkbox]):not([type=radio]), textarea, select')) document.body.classList.add('typing');
});
document.addEventListener('focusout', () => document.body.classList.remove('typing'));
