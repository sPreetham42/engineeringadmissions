import { expect, test } from '@playwright/test';

import { PAGES } from './pages';

for (const path of PAGES) {
  test(`${path}: one h1, noindex, no overflow`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

test('medical hub: scope first, no medical guidance notes, no recommendation wording (FR-MED-01, -03)', async ({ page }) => {
  await page.goto('/medical-admissions/');
  const hero = page.locator('.page-hero');
  await expect(hero.locator('.scope-band')).toContainText('not medical advice');
  await expect(page.locator('.gnote')).toHaveCount(0);
  const text = (await page.locator('main').innerText()).toLowerCase();
  for (const phrase of ['get your college shortlist', 'choice-filling strategy', 'we recommend']) expect(text).not.toContain(phrase);
});

test('medical reminder hides for the session only', async ({ page }) => {
  await page.goto('/medical-admissions/');
  await page.getByRole('button', { name: 'Hide for now' }).click();
  await expect(page.locator('#medReminder')).toBeHidden();
  await page.reload();
  await expect(page.locator('#medReminder')).toBeHidden();
});

test('engineering hub: every process step carries a source or verify stamp', async ({ page }) => {
  await page.goto('/engineering-admissions/');
  const rows = page.locator('#how .rows > li');
  await expect(rows).toHaveCount(7);
  for (const row of await rows.all()) await expect(row.locator('.stamp-s')).toHaveCount(1);
});

test('placeholders are visible as placeholders, never as invented facts (BM-01, Q-11)', async ({ page }) => {
  await page.goto('/services/');
  await expect(page.getByText('[BM-01e', { exact: false }).first()).toBeVisible();
  await page.goto('/contact/');
  await expect(page.getByText('[Q-11', { exact: false }).first()).toBeVisible();
});

test.describe('navigation', () => {
  test('mega-panel: click and keyboard open it, Esc closes and returns focus (FR-NAV-02)', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop navigation');
    await page.goto('/about/');
    const toggle = page.getByRole('button', { name: /Engineering/ });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(page.locator('#mega-engineering')).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(page.locator('#mega-engineering')).toBeHidden();
    await expect(toggle).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#mega-engineering')).toBeVisible();
    await page.locator('#mega-engineering a').first().click();
    await expect(page).toHaveURL(/\/engineering-admissions\/$/);
  });

  test('action bar on mobile, absent on the enquiry flow (FR-NAV-04)', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile only');
    await page.goto('/about/');
    const bar = page.getByRole('navigation', { name: 'Quick contact' });
    await expect(bar).toBeVisible();
    await expect(bar.getByRole('link', { name: 'Enquire' })).toHaveAttribute('href', '/enquire/');
    await page.goto('/enquire/');
    await expect(page.getByRole('navigation', { name: 'Quick contact' })).toHaveCount(0);
  });

  test('action bar steps aside while typing', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile only');
    await page.goto('/contact/');
    await page.getByLabel('Your name').focus();
    await expect(page.getByRole('navigation', { name: 'Quick contact' })).toBeHidden();
  });

  test('contact actions show a pending notice instead of a fake number (Q-11)', async ({ page }) => {
    await page.goto('/contact/');
    await page.getByRole('link', { name: 'WhatsApp' }).first().click();
    await expect(page.locator('#toast')).toContainText('Q-11');
  });
});
