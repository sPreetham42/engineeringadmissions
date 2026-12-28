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

test('the guide is described, never named; no management wording, no IIT/NIT (owner rules)', async ({ page }) => {
  await page.goto('/');
  const text = await page.locator('body').innerText();
  expect(text).toContain('established professor and head of department');
  for (const banned of [/lohith/i, /management/i, /\bIITs?\b/, /\bNITs?\b/, /JoSAA/]) expect(text).not.toMatch(banned);
});

test('no links to pages that do not exist yet', async ({ page }) => {
  await page.goto('/');
  const hrefs = await page.locator('a[href^="/"]').evaluateAll(as => as.map(a => a.getAttribute('href')));
  for (const h of hrefs) expect(h).toMatch(/^\/(#.*)?$/);
});

test.describe('navigation', () => {
  test('action bar on mobile carries only direct contact', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile only');
    await page.goto('/');
    const bar = page.getByRole('navigation', { name: 'Quick contact' });
    await expect(bar).toBeVisible();
    await expect(bar.getByRole('link', { name: 'Enquire' })).toHaveCount(0);
  });

  test('contact actions show a pending notice instead of a fake number (Q-11)', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'WhatsApp' }).first().click();
    await expect(page.locator('#toast')).toContainText('Q-11');
  });
});
