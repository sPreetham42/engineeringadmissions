import { expect, test, type Page } from '@playwright/test';

const visiblePanel = (page: Page) => page.locator('[role=tabpanel]:not([hidden])');

test('first viewport: purpose, both pathways, guarantee boundary (J1, OD-02)', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Less noise. More direction. A path that fits.' })).toBeVisible();
  await expect(page.locator('.node.eng')).toBeVisible();
  await expect(page.locator('.node.med')).toBeVisible();
  await expect(page.getByText('Guidance, never seat guarantees')).toBeVisible();
});

test('route switch: keyboard tabs with one visible panel (M-09, J5)', async ({ page }) => {
  await page.goto('/');
  const eng = page.getByRole('tab', { name: /Engineering/ });
  await eng.focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('tab', { name: /Medical/ })).toBeFocused();
  await expect(visiblePanel(page)).toHaveCount(1);
  await expect(visiblePanel(page)).toHaveAttribute('id', 'p-med');
  await page.keyboard.press('End');
  await expect(visiblePanel(page)).toHaveAttribute('id', 'p-exp');
  await page.keyboard.press('Home');
  await expect(visiblePanel(page)).toHaveAttribute('id', 'p-eng');
});

test('rapid switching never leaves two panels visible', async ({ page }) => {
  await page.goto('/');
  for (const name of [/Medical/, /Still exploring/, /Engineering/, /Medical/]) await page.getByRole('tab', { name }).click();
  await expect(visiblePanel(page)).toHaveCount(1);
  await expect(visiblePanel(page)).toHaveAttribute('id', 'p-med');
});

test('medical scope note shows before anything else in the panel (FR-MED-01)', async ({ page }) => {
  await page.goto('/?route=med');
  const panel = visiblePanel(page);
  await expect(panel).toHaveAttribute('id', 'p-med');
  await expect(panel.locator(':scope > *').first()).toHaveText(/not medical advice/i);
});

test('atlas pathway node switches the route in place without reloading', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => ((window as any).__marker = 1));
  // keyboard activation: on mobile the node sits below the fold and flattens as it scrolls in, so a pointer click never sees it "stable"
  await page.locator('#nodes').getByRole('link', { name: 'Medical' }).press('Enter');
  await expect(visiblePanel(page)).toHaveAttribute('id', 'p-med');
  expect(await page.evaluate(() => (window as any).__marker)).toBe(1);
});

test('method progress completes when scrolled through (M-12)', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += innerHeight * .5) { scrollTo(0, y); await new Promise(r => setTimeout(r, 100)); }
  });
  await expect(page.locator('.step.done')).toHaveCount(4);
});

test('reduced motion: everything readable, nothing hidden (§13.4, J6)', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/\bmotion\b/);
  const hidden = await page.$$eval('[data-reveal],[data-reveal-lines],[data-intro],h1 .line>span', els =>
    els.filter(e => !e.closest('[hidden]') && parseFloat(getComputedStyle(e).opacity) < .5).length); // .trust is .82 by design
  expect(hidden).toBe(0);
  await expect(page.getByRole('button', { name: /Resume motion/ }).first()).toBeDisabled();
});

test('pause control stops idle motion and is remembered', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Pause motion/ }).first().click();
  await expect(page.locator('html')).toHaveClass(/\bpaused\b/);
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/\bpaused\b/);
});

test('no horizontal overflow', async ({ page }) => {
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('mobile menu: opens with focus inside, Esc closes and returns focus (M-15)', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only');
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(page.locator('#menuPanel')).toHaveClass(/open/);
  await expect(page.locator('#menuPanel a').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#menuPanel')).not.toHaveClass(/open/);
  await expect(page.locator('#menuBtn')).toBeFocused();
});

test.describe('without JavaScript (§13.4 fallback)', () => {
  test.use({ javaScriptEnabled: false });
  test('all content and every pathway panel is readable', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[role=tabpanel]:visible')).toHaveCount(3);
    for (const name of ['Engineering', 'Medical', 'Colleges', 'Ask']) await expect(page.locator('#nodes').getByRole('link', { name })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Orient', exact: true })).toBeVisible();
  });
});
