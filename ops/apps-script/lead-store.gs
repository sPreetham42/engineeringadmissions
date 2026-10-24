/**
 * Lead store: Google Apps Script bound to the owner's Google Sheet (PRD §15.5, D-13, Q-14).
 *
 * Setup (once, by the owner):
 *   1. Create a Google Sheet. Extensions → Apps Script → paste this file.
 *   2. Project Settings → Script properties: SECRET (long random string, also set as LEAD_WEBHOOK_SECRET
 *      in Cloudflare) and ALERT_EMAIL (who gets the hourly digest and alerts).
 *   3. Run setup() once and approve the permissions it asks for.
 *   4. Deploy → New deployment → Web app → Execute as: Me · Who has access: Anyone.
 *      Put the web-app URL into Cloudflare as LEAD_WEBHOOK_URL.
 *
 * Behaviour:
 *   - doPost appends one row per enquiry; the same idempotency key never creates a second row.
 *   - The same phone within 24 hours is flagged "possible duplicate", never dropped.
 *   - hourlyDigest emails new rows from the past hour through Gmail, independent of the site's email API,
 *     so a lead in the sheet reaches the owner even if that API is down (§15.5.3).
 *   - dailySyntheticCheck alerts if the daily test enquiry hasn't arrived in 26 hours.
 */

const COLUMNS = ['Received', 'Ref', 'Status', 'Test', 'Name', 'Phone', 'WhatsApp', 'I am a', '18+', 'Guardian', 'Guardian phone',
  'Pathway', 'Stage', 'Scope', 'Email', 'Exam', 'Score/rank', 'Preferences', 'Budget', 'Best time', 'Message', 'About',
  'Page', 'CTA', 'UTM', 'Consent version', 'Idempotency key', 'Flags', 'Notes'];
const COL = Object.fromEntries(COLUMNS.map((c, i) => [c, i + 1]));

function props_() { return PropertiesService.getScriptProperties(); }
function sheet_(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(name) || ss.insertSheet(name);
}
function reply_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }

function setup() {
  const leads = sheet_('Leads');
  if (leads.getLastRow() === 0) { leads.appendRow(COLUMNS); leads.setFrozenRows(1); }
  const alerts = sheet_('Alerts');
  if (alerts.getLastRow() === 0) alerts.appendRow(['When', 'Alert']);
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('hourlyDigest').timeBased().everyHours(1).create();
  ScriptApp.newTrigger('dailySyntheticCheck').timeBased().atHour(9).everyDays(1).inTimezone('Asia/Kolkata').create();
}

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return reply_({ ok: false, error: 'bad_json' }); }
  if (!body || body.secret !== props_().getProperty('SECRET')) return reply_({ ok: false, error: 'forbidden' });

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return reply_({ ok: false, error: 'busy' });
  try {
    const leads = sheet_('Leads');
    const L = body.lead || {};
    // idempotency: a retry or double-submit returns the existing row instead of adding one
    const existing = leads.getRange(2, COL['Idempotency key'], Math.max(leads.getLastRow() - 1, 1), 1)
      .createTextFinder(String(L.idempotencyKey || '')).matchEntireCell(true).findNext();
    if (existing && L.idempotencyKey) return reply_({ ok: true, duplicate: true });

    const flags = recentPhone_(leads, L.phone) ? 'possible duplicate (same phone within 24 h)' : '';
    leads.appendRow([
      body.receivedAt, body.ref, 'new', body.test ? 'yes' : '', L.name, L.phone, L.whatsapp ? 'yes' : '', L.role,
      L.adult === undefined ? '' : (L.adult ? 'yes' : 'no'), L.guardianName || '', L.guardianPhone || '',
      L.pathway, L.stage, L.scope, L.email || '', L.exam || '', L.score || '', L.preferences || '', L.budget || '',
      L.bestTime || '', L.message || '', L.context || '', L.sourcePage || '', L.ctaId || '',
      L.utm ? JSON.stringify(L.utm) : '', L.consentVersion, L.idempotencyKey, flags, ''
    ]);
    return reply_({ ok: true });
  } catch (err) {
    sheet_('Alerts').appendRow([new Date(), 'doPost failed: ' + err]);
    return reply_({ ok: false, error: 'write_failed' });
  } finally {
    lock.releaseLock();
  }
}

function recentPhone_(leads, phone) {
  if (!phone || leads.getLastRow() < 2) return false;
  const n = leads.getLastRow() - 1;
  const rows = leads.getRange(2, 1, n, COL['Phone']).getValues();
  const dayAgo = Date.now() - 24 * 3600 * 1000;
  return rows.some(r => r[COL['Phone'] - 1] === phone && new Date(r[0]).getTime() > dayAgo);
}

function hourlyDigest() {
  const leads = sheet_('Leads');
  if (leads.getLastRow() < 2) return;
  const hourAgo = Date.now() - 3600 * 1000;
  const rows = leads.getRange(2, 1, leads.getLastRow() - 1, COLUMNS.length).getValues()
    .filter(r => new Date(r[0]).getTime() > hourAgo && r[COL['Test'] - 1] !== 'yes');
  if (!rows.length) return;
  const lines = rows.map(r => `${r[COL['Ref'] - 1]} · ${r[COL['Name'] - 1]} · ${r[COL['Phone'] - 1]} · ${r[COL['Pathway'] - 1]} · ${r[COL['Stage'] - 1]}${r[COL['Flags'] - 1] ? ' · ' + r[COL['Flags'] - 1] : ''}`);
  MailApp.sendEmail(props_().getProperty('ALERT_EMAIL'), `${rows.length} new enquir${rows.length === 1 ? 'y' : 'ies'} (sheet digest)`,
    lines.join('\n') + '\n\nOpen the sheet: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl());
}

function dailySyntheticCheck() {
  const leads = sheet_('Leads');
  const since = Date.now() - 26 * 3600 * 1000;
  const n = Math.max(leads.getLastRow() - 1, 0);
  const seen = n && leads.getRange(2, 1, n, COL['Test']).getValues().some(r => r[COL['Test'] - 1] === 'yes' && new Date(r[0]).getTime() > since);
  if (!seen) {
    sheet_('Alerts').appendRow([new Date(), 'No synthetic test enquiry in 26 hours']);
    MailApp.sendEmail(props_().getProperty('ALERT_EMAIL'), 'ALERT: enquiry pipeline test missing',
      'The daily synthetic enquiry did not reach the sheet in the last 26 hours. Check the website form and the Cloudflare function logs.');
  }
}
