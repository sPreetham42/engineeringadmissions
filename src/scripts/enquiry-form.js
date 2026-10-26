/* Enquiry form behaviour (PRD §12.4, §15.5.1). Rules come from src/lib/enquiry.ts, the same module
   the server uses. Paths: Turnstile OK → fetch; fetch fails → native POST with the same token and key;
   Turnstile fails or times out (10 s) → notice with call/WhatsApp, typed values kept. */
import { validate, STEP1, PATHWAYS } from '../lib/enquiry';
import { track } from './analytics.js';

const TURNSTILE_TIMEOUT_MS = 10_000;
const form = document.getElementById('enq');
if (form) init(form);

function init(form) {
  const $ = id => document.getElementById(id);
  const full = form.dataset.variant === 'full';
  const submit = $('enqSubmit'), alertBox = $('enqAlert');
  const params = new URLSearchParams(location.search);
  let token = null, widgetId = null, attempted = false, started = false, tsTimer = null, tsLoading = false;

  // ---- hidden context: never personal data ----
  $('f-key').value = crypto.randomUUID();
  $('f-source').value = location.pathname;
  $('f-cta').value = (params.get('cta') ?? '').slice(0, 60);
  const utm = {};
  for (const [k, v] of params) if (/^utm_(source|medium|campaign|term|content)$/.test(k)) utm[k] = v.slice(0, 80);
  $('f-utm').value = Object.keys(utm).length ? JSON.stringify(utm) : '';

  // ---- prefill from the link that brought them here ----
  const pathway = params.get('pathway');
  if (pathway && pathway in PATHWAYS) form.pathway.value = pathway;
  const contexts = JSON.parse(form.dataset.contexts || '{}');
  const college = params.get('college'), course = params.get('course');
  const key = college && course && contexts[`${college}/${course}`] ? `${college}/${course}` : college; // course only within its college
  if (key && contexts[key]) {
    $('f-context').value = key;
    $('ctxLabel').textContent = contexts[key];
    $('ctxChip').hidden = false;
    if (!form.pathway.value) form.pathway.value = 'engineering';
  }
  $('ctxClear').addEventListener('click', () => { $('f-context').value = ''; $('ctxChip').hidden = true; $('f-name').focus(); });

  const ERROR_CODES = {
    not_saved: 'We couldn’t save your enquiry just now. Please try again, or call or WhatsApp us.',
    verification_failed: 'We couldn’t verify that submission. Please try again.',
    rate_limited: 'Too many attempts from this connection. Please wait a few minutes, or call or WhatsApp us.',
    invalid: 'Some details need another look. Please check the form.',
    bad_request: 'Something went wrong with the form. Please try again.'
  };
  const code = params.get('error');
  if (code && ERROR_CODES[code]) alertBox.textContent = ERROR_CODES[code];

  // ---- JS is running: hide the no-JS notice, set up steps and conditional fields ----
  $('enqNotice').hidden = true;
  const step2 = $('enqStep2');
  if (full) { step2.hidden = true; $('enqSubmitRow').hidden = true; }

  const conds = [...form.querySelectorAll('[data-show]')];
  function syncConditions() {
    const val = n => form.elements[n] instanceof RadioNodeList ? form.elements[n].value : form.elements[n]?.value;
    for (const el of conds) {
      const [name, want] = el.dataset.show.split('=');
      let show = val(name) === want;
      if (name === 'adult') show = show && val('role') === 'student'; // guardian fields only for under-18 students
      el.hidden = !show;
    }
  }
  form.addEventListener('change', syncConditions);
  syncConditions();

  // ---- data & validation ----
  function collect() {
    const fd = new FormData(form), out = {};
    for (const [k, v] of fd) out[k] = v;
    out.utm = out.utm ? JSON.parse(out.utm) : undefined;
    return out;
  }
  const fieldFor = name => form.querySelector(`[name="${name}"]`);
  const ORDER = ['name', 'phone', 'role', 'adult', 'guardianName', 'guardianPhone', 'pathway', 'stage', 'consent', 'email', 'bestTime', 'form'];

  function showErrors(errors, only) {
    const relevant = Object.fromEntries(Object.entries(errors).filter(([k]) => !only || only.includes(k) || k === 'form'));
    for (const n of ORDER) {
      const err = $(`e-${n}`), inputs = form.querySelectorAll(`[name="${n}"]`);
      if (err) err.textContent = relevant[n] ?? '';
      inputs.forEach(i => relevant[n] ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'));
    }
    const keys = ORDER.filter(k => relevant[k]);
    if (!keys.length) { alertBox.textContent = ''; return true; }
    alertBox.textContent = `${relevant[keys[0]]}${keys.length > 1 ? ` (${keys.length} things to fix)` : ''}`;
    const first = fieldFor(keys[0]);
    (first && !first.closest('[hidden]') ? first : alertBox).focus();
    track('enquiry_submit_error', { reason: 'validation' });
    return false;
  }
  form.addEventListener('input', e => {
    if (!started) { started = true; track('enquiry_start', { form: full ? 'full' : 'short', context_type: $('f-context').value ? 'college' : 'none' }); }
    if (!attempted || !e.target.name) return;
    const r = validate(collect()); // live re-validation after the first attempt, field by field
    const n = e.target.name, msg = r.ok ? '' : (r.errors[n] ?? '');
    const err = $(`e-${n}`);
    if (err) err.textContent = msg;
    form.querySelectorAll(`[name="${n}"]`).forEach(i => msg ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'));
  });

  // ---- steps (full variant) ----
  function goStep(n) {
    const one = n === 1;
    form.querySelector('.step-1').hidden = !one;
    step2.hidden = one;
    $('enqSubmitRow').hidden = one;
    $('enqProgress').dataset.step = String(n);
    $('enqStepLabel').textContent = `Step ${n} of 2`;
    (one ? $('f-name') : $('f-email')).focus();
  }
  if (full) {
    $('enqNext').addEventListener('click', () => {
      attempted = true;
      const r = validate(collect());
      if (!showErrors(r.ok ? {} : r.errors, STEP1)) return;
      track('enquiry_step_complete', { step: 1 });
      goStep(2);
    });
    $('enqBack').addEventListener('click', () => goStep(1));
  }

  // ---- Turnstile (loaded on first interaction; FR-ENQ-03, FR-ENQ-11) ----
  function turnstileFailed(reason) {
    clearTimeout(tsTimer);
    submit.disabled = true;
    $('enqTsFail').hidden = false;
    $('enqWait').textContent = '';
    track('enquiry_submit_error', { reason });
  }
  window.onTurnstileLoad = () => {
    try {
      widgetId = window.turnstile.render('#cfSlot', {
        sitekey: form.dataset.sitekey, action: 'enquiry', appearance: 'interaction-only', size: 'flexible',
        callback: t => { token = t; clearTimeout(tsTimer); submit.disabled = false; $('enqWait').textContent = ''; $('enqTsFail').hidden = true; },
        'expired-callback': () => { token = null; submit.disabled = true; },
        'error-callback': () => turnstileFailed('turnstile_unavailable')
      });
    } catch { turnstileFailed('turnstile_unavailable'); }
  };
  function loadTurnstile() {
    if (tsLoading) return;
    tsLoading = true;
    $('enqWait').textContent = 'Checking the form is safe to send…';
    tsTimer = setTimeout(() => { if (!token) turnstileFailed('turnstile_timeout'); }, TURNSTILE_TIMEOUT_MS);
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onTurnstileLoad';
    s.async = true;
    s.onerror = () => turnstileFailed('turnstile_unavailable');
    document.head.appendChild(s);
  }
  form.addEventListener('focusin', loadTurnstile, { once: true });
  form.addEventListener('pointerdown', loadTurnstile, { once: true });

  // ---- submit ----
  form.addEventListener('submit', async e => {
    e.preventDefault();
    attempted = true;
    const data = collect();
    const r = validate(data);
    if (!r.ok) {
      if (full && Object.keys(r.errors).some(k => STEP1.includes(k))) goStep(1);
      showErrors(r.errors);
      return;
    }
    if (!token) { $('enqWait').textContent = 'Still checking the form is safe to send…'; return; }
    alertBox.textContent = '';
    submit.disabled = true; submit.classList.add('busy');
    let res;
    try {
      res = await fetch('/api/enquire', {
        method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ ...data, 'cf-turnstile-response': token })
      });
    } catch {
      // network/fetch failure: fall back to a native POST carrying the same token and idempotency key
      track('enquiry_submit_error', { reason: 'fetch_failed' });
      HTMLFormElement.prototype.submit.call(form);
      return;
    }
    submit.classList.remove('busy');
    const body = await res.json().catch(() => ({}));
    if (res.ok) return done(body.ref, body.scope);
    submit.disabled = false;
    if (res.status === 422 && body.errors) { showErrors(body.errors); return; }
    if (res.status === 403 && window.turnstile && widgetId !== null) { token = null; submit.disabled = true; window.turnstile.reset(widgetId); }
    alertBox.textContent = (ERROR_CODES[body.error] ?? ERROR_CODES.not_saved) + ' Your details are still in the form.';
    alertBox.focus();
    track('enquiry_submit_error', { reason: body.error ?? `http_${res.status}` });
  });

  // ---- success: the form dissolves into the confirmation (M-16) ----
  function done(ref, scope) {
    const confirm = $('enqDone');
    $('enqRef').textContent = ref;
    $('enqDoneM1').hidden = scope !== 'M1';
    form.hidden = true;
    confirm.hidden = false;
    confirm.classList.add('landing');
    confirm.focus();
    track('enquiry_submit_success', { stream: form.pathway.value, stage: form.stage.value, context_type: $('f-context').value ? 'college' : 'none' });
  }
}
