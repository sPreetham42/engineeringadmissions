/* Styled picker for the hero stage selector. The native <select> stays the source of truth (form submit, atlas
   gravity listen to its "change"); this only replaces how it looks and is operated. Without JS the select shows.
   Pattern: button + listbox (WAI-ARIA APG "collapsible dropdown listbox"). */
const pickers = [];

function enhance(sel) {
  const label = document.querySelector(`label[for="${sel.id}"]`);
  const wrap = document.createElement('span');
  wrap.className = 'picker';
  const btn = document.createElement('button');
  btn.type = 'button'; btn.id = `${sel.id}-btn`; btn.className = 'picker-btn';
  btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
  if (label) { label.id ||= `${sel.id}-label`; btn.setAttribute('aria-labelledby', `${label.id} ${btn.id}`); label.htmlFor = btn.id; }
  const list = document.createElement('ul');
  list.className = 'picker-list'; list.id = `${sel.id}-list`; list.tabIndex = -1;
  list.setAttribute('role', 'listbox'); list.hidden = true;
  if (label) list.setAttribute('aria-labelledby', label.id);
  btn.setAttribute('aria-controls', list.id);
  const opts = [...sel.options].map((o, i) => {
    const li = document.createElement('li');
    li.id = `${sel.id}-opt-${i}`; li.setAttribute('role', 'option'); li.textContent = o.text;
    li.addEventListener('click', () => { choose(i); close(true); });
    li.addEventListener('pointermove', () => activate(i));
    list.append(li);
    return li;
  });
  let active = sel.selectedIndex;

  const sync = () => {
    btn.textContent = sel.options[sel.selectedIndex].text;
    opts.forEach((li, i) => li.setAttribute('aria-selected', String(i === sel.selectedIndex)));
  };
  const activate = i => {
    active = Math.max(0, Math.min(opts.length - 1, i));
    opts.forEach((li, j) => li.classList.toggle('picker-active', j === active));
    list.setAttribute('aria-activedescendant', opts[active].id);
    opts[active].scrollIntoView({ block: 'nearest' });
  };
  const choose = i => {
    if (i === sel.selectedIndex) return;
    sel.selectedIndex = i; sync();
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const open = () => {
    pickers.forEach(p => p !== api && p.close(false));
    list.hidden = false; btn.setAttribute('aria-expanded', 'true'); wrap.classList.add('open');
    activate(sel.selectedIndex); list.focus({ preventScroll: true });
  };
  const close = refocus => {
    if (list.hidden) return;
    list.hidden = true; btn.setAttribute('aria-expanded', 'false'); wrap.classList.remove('open');
    if (refocus) btn.focus();
  };

  btn.addEventListener('click', () => (list.hidden ? open() : close(true)));
  btn.addEventListener('keydown', e => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); open(); }
  });
  list.addEventListener('keydown', e => {
    const k = e.key;
    if (k === 'ArrowDown') activate(active + 1);
    else if (k === 'ArrowUp') activate(active - 1);
    else if (k === 'Home') activate(0);
    else if (k === 'End') activate(opts.length - 1);
    else if (k === 'Enter' || k === ' ') { choose(active); close(true); }
    else if (k === 'Escape') close(true);
    else if (k === 'Tab') { choose(active); close(false); return; }
    else return;
    e.preventDefault();
  });
  list.addEventListener('focusout', e => { if (!wrap.contains(e.relatedTarget)) close(false); });

  sel.classList.add('picker-native'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
  sel.after(wrap); wrap.append(btn, list);
  sel.addEventListener('change', sync);
  sync();
  const api = { close, wrap };
  pickers.push(api);
}

document.querySelectorAll('select[data-picker]').forEach(enhance);
document.addEventListener('pointerdown', e => pickers.forEach(p => !p.wrap.contains(e.target) && p.close(false)));
