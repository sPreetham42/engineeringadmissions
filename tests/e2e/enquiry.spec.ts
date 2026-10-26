import { expect, test, type Page, type Route } from '@playwright/test';

// Turnstile stand-in: renders a hidden token field like the real widget and reports success.
const TS_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js*';
const tsPass = `window.turnstile={render:function(sel,o){var i=document.createElement('input');i.type='hidden';i.name='cf-turnstile-response';i.value='test-token';document.querySelector(sel).appendChild(i);setTimeout(function(){o.callback('test-token')},30);return 'w1'},reset:function(){}};window.onTurnstileLoad&&window.onTurnstileLoad();`;
const tsSilent = `window.turnstile={render:function(){return 'w1'},reset:function(){}};window.onTurnstileLoad&&window.onTurnstileLoad();`;

async function stubTurnstile(page: Page, body = tsPass) {
  await page.route(TS_URL, r => r.fulfill({ contentType: 'application/javascript', body }));
}
/** Captures what the form sends and answers like the endpoint would. */
async function stubApi(page: Page, reply: (body: any) => { status: number; json: unknown }) {
  const sent: any[] = [];
  await page.route('**/api/enquire', async (r: Route) => {
    const body = r.request().postDataJSON();
    sent.push(body);
    const { status, json } = reply(body);
    await r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(json) });
  });
  return sent;
}
async function fillStep1(page: Page, opts: { role?: string; pathway?: string } = {}) {
  await page.getByLabel('Your name').fill('Asha Rao');
  await page.getByLabel('Phone', { exact: true }).fill('98450 12345');
  await page.getByLabel(opts.role ?? 'Parent or guardian', { exact: true }).check();
  await page.getByLabel('Pathway').selectOption(opts.pathway ?? 'engineering');
  await page.getByLabel('Where are you in the process?').selectOption('management');
  await page.getByRole('checkbox', { name: /I agree/ }).check();
}

test.describe('enquiry form (PRD §12.4, FR-ENQ-*)', () => {
  test('step 1 errors: announced, marked invalid, focus moves to the first problem', async ({ page }) => {
    await stubTurnstile(page);
    await page.goto('/enquire/');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByRole('alert')).toContainText('Please enter your name.');
    await expect(page.getByLabel('Your name')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByLabel('Your name')).toBeFocused();
    // live re-validation after the first attempt
    await page.getByLabel('Your name').fill('Asha');
    await expect(page.getByLabel('Your name')).not.toHaveAttribute('aria-invalid', 'true');
  });

  test('a student under 18 must give a parent or guardian (FR-PRIV-05)', async ({ page }) => {
    await stubTurnstile(page);
    await page.goto('/enquire/');
    await expect(page.getByLabel('Parent or guardian’s name')).toBeHidden();
    await fillStep1(page, { role: 'Student' });
    await page.getByLabel('No, I’m under 18').check();
    await expect(page.getByLabel('Parent or guardian’s name')).toBeVisible();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByRole('alert')).toContainText('parent or guardian');
  });

  test('happy path: two steps, confirmation with reference, context and no personal data in the URL', async ({ page }) => {
    await stubTurnstile(page);
    const sent = await stubApi(page, () => ({ status: 200, json: { ok: true, ref: 'ENQ-ABCD1234', scope: 'general' } }));
    await page.goto('/enquire/?college=rv-college-of-engineering&course=computer-science-and-engineering&utm_source=whatsapp');
    await expect(page.getByText('About: RVCE · B.E. Computer Science and Engineering')).toBeVisible();
    await fillStep1(page);
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByText('Step 2 of 2')).toBeVisible();
    await page.getByLabel(/Email/).fill('asha@example.in');
    await expect(page.getByRole('button', { name: /Send enquiry/ })).toBeEnabled();
    await page.getByRole('button', { name: /Send enquiry/ }).click();
    await expect(page.getByRole('heading', { name: 'Your question is on the map.' })).toBeVisible();
    await expect(page.getByText('ENQ-ABCD1234')).toBeVisible();
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ name: 'Asha Rao', context: 'rv-college-of-engineering/computer-science-and-engineering', utm: { utm_source: 'whatsapp' }, 'cf-turnstile-response': 'test-token', website: '' });
    expect(sent[0].idempotencyKey).toMatch(/^[0-9a-f-]{36}$/);
    expect(page.url()).not.toContain('Asha');
  });

  test('medical: scope shown before sending and on the confirmation (FR-MED-02)', async ({ page }) => {
    await stubTurnstile(page);
    await stubApi(page, () => ({ status: 200, json: { ok: true, ref: 'ENQ-MED00001', scope: 'M1' } }));
    await page.goto('/enquire/?pathway=medical');
    await expect(page.getByLabel('Pathway')).toHaveValue('medical');
    await expect(page.getByText(/don’t currently offer personalised medical-college recommendations/).first()).toBeVisible();
    await fillStep1(page, { pathway: 'medical' });
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: /Send enquiry/ }).click();
    await expect(page.locator('#enqDoneM1')).toBeVisible();
  });

  test('server failure keeps everything typed and says what to do (503)', async ({ page }) => {
    await stubTurnstile(page);
    await stubApi(page, () => ({ status: 503, json: { error: 'not_saved' } }));
    await page.goto('/contact/');
    await fillStep1(page);
    await page.getByRole('button', { name: /Send enquiry/ }).click();
    await expect(page.getByRole('alert')).toContainText('couldn’t save your enquiry');
    await expect(page.getByRole('alert')).toContainText('still in the form');
    await expect(page.getByLabel('Your name')).toHaveValue('Asha Rao');
    await expect(page.getByRole('button', { name: /Send enquiry/ })).toBeEnabled();
  });

  test('server-side field errors are shown on the fields (422)', async ({ page }) => {
    await stubTurnstile(page);
    await stubApi(page, () => ({ status: 422, json: { error: 'invalid', errors: { phone: 'Server says no.' } } }));
    await page.goto('/contact/');
    await fillStep1(page);
    await page.getByRole('button', { name: /Send enquiry/ }).click();
    await expect(page.locator('#e-phone')).toHaveText('Server says no.');
  });

  test('Turnstile blocked: notice with alternatives, nothing lost (FR-ENQ-11)', async ({ page }) => {
    await page.route(TS_URL, r => r.abort());
    await page.goto('/contact/');
    await page.getByLabel('Your name').fill('Asha Rao');
    await expect(page.getByText('We couldn’t load the spam check.')).toBeVisible();
    await expect(page.getByRole('button', { name: /Send enquiry/ })).toBeDisabled();
    await expect(page.getByLabel('Your name')).toHaveValue('Asha Rao');
  });

  test('Turnstile never answers: notice after 10 s', async ({ page }) => {
    await page.clock.install();
    await stubTurnstile(page, tsSilent);
    await page.goto('/contact/');
    await page.getByLabel('Your name').fill('Asha Rao');
    await page.clock.runFor(10_500);
    await expect(page.getByText('We couldn’t load the spam check.')).toBeVisible();
  });

  test('fetch fails: falls back to a native POST and lands on the thank-you page', async ({ page }) => {
    await stubTurnstile(page);
    await page.route('**/api/enquire', r => r.request().resourceType() === 'fetch'
      ? r.abort()
      : r.fulfill({ status: 303, headers: { location: '/enquire/thank-you/?ref=ENQ-NATIVE01&scope=general' } }));
    await page.goto('/contact/');
    await fillStep1(page);
    await page.getByRole('button', { name: /Send enquiry/ }).click();
    await expect(page).toHaveURL(/\/enquire\/thank-you\/\?ref=ENQ-NATIVE01/);
    await expect(page.getByText('ENQ-NATIVE01')).toBeVisible();
  });

  test('a server error code in the URL is shown on the form', async ({ page }) => {
    await stubTurnstile(page);
    await page.goto('/enquire/?error=rate_limited');
    await expect(page.getByRole('alert')).toContainText('Too many attempts');
  });
});

test.describe('enquiry form without JavaScript (FR-ENQ-11)', () => {
  test.use({ javaScriptEnabled: false });
  test('fields render, submit is disabled, alternatives are offered', async ({ page }) => {
    await page.goto('/enquire/');
    await expect(page.getByLabel('Your name')).toBeVisible();
    await expect(page.getByRole('button', { name: /Send enquiry/ })).toBeDisabled();
    await expect(page.getByText('The online form needs JavaScript for spam protection.')).toBeVisible();
  });
});
