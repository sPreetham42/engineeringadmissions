/* Analytics stub (PRD §14.7). No network calls until the tool is chosen (Q-12, REC Plausible).
   Elements opt in with data-track="event_name" and optional data-track-props='{"channel":"call"}'.
   Never send personal data: no form values, no search text, nothing from the URL query. */
export function track(name, props = {}) {
  if (typeof window.plausible === 'function') window.plausible(name, { props }); // wired when Q-12 is decided
  if (import.meta.env.DEV) console.debug('[track]', name, props);
}

document.addEventListener('click', e => {
  const el = e.target instanceof Element && e.target.closest('[data-track]');
  if (!el) return;
  let props = {};
  try { props = JSON.parse(el.getAttribute('data-track-props') || '{}'); } catch { /* malformed props: send the event without them */ }
  track(el.getAttribute('data-track'), { ...props, page_type: document.body.dataset.pageType || 'other' });
});

document.addEventListener('submit', e => {
  const form = e.target;
  if (form instanceof HTMLFormElement && form.dataset.track) track(form.dataset.track, { page_type: document.body.dataset.pageType || 'other' });
});
