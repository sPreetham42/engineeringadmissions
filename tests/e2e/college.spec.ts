import { expect, test } from '@playwright/test';

const URL = '/colleges/sample-engineering-college/';

test('illustrative record is labelled before anything else (§11.0 #7)', async ({ page }) => {
  await page.goto(URL);
  await expect(page.getByText(/Illustrative sample · not a real institution · not live data/)).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Sample Institute of Engineering' })).toBeVisible();
});

test('expired volatile fee is withheld from the HTML, current fees render (§10.4)', async ({ page }) => {
  const html = await (await page.request.get(URL)).text();
  const nriRow = html.slice(html.indexOf('NRI quota'), html.indexOf('</tr>', html.indexOf('NRI quota')));
  expect(nriRow).toContain('Being re-verified for 2027-28');
  expect(nriRow).not.toContain('₹'); // the stale value never reaches the page
  await page.goto(URL);
  await expect(page.locator('[data-valid-until="2027-07-31"]')).toHaveCount(3);
});

test('facts carry source stamps; guidance is signed and dated (§10.3)', async ({ page }) => {
  await page.goto(URL);
  await expect(page.locator('.stamp-s.fact')).toHaveCount(4);
  await expect(page.locator('.gnote .by')).toHaveCount(2);
  await expect(page.locator('.gnote .by').first()).toHaveText(/Guidance · L\.J\.J\. · 14 Aug 2026/);
});

test('verification questions and disclosure slot are present', async ({ page }) => {
  await page.goto(URL);
  await expect(page.getByRole('heading', { name: /Questions to verify with the college/ })).toBeAttached();
  await expect(page.getByText(/\[Disclosure slot\]/)).toBeAttached();
});

test('header marks the current section', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop navigation');
  await page.goto(URL);
  await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Explore colleges' })).toHaveAttribute('aria-current', 'page');
});
