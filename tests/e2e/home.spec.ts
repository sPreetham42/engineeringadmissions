import { expect, test, type Page } from '@playwright/test';

const visiblePanel = (page: Page) => page.locator('[role=tabpanel]:not([hidden])');

test('first viewport: purpose and both pathways; the guarantee boundary stays on the page (J1, OD-02)', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Less noise. More direction. A path that fits.' })).toBeVisible();
  await expect(page.locator('header .brand').getByText('engineeringadmissions')).toBeVisible();
  await expect(page.locator('.node.eng')).toBeVisible();
  await expect(page.locator('.node.med')).toBeVisible();
  await expect(page.getByText('Promise or guarantee a seat')).toHaveCount(1); // owner removed the hero trust line, 7 Nov 2026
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
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/');
  for (const name of [/Medical/, /Still exploring/, /Engineering/, /Medical/]) await page.getByRole('tab', { name }).click();
  await expect(visiblePanel(page)).toHaveCount(1);
  await expect(visiblePanel(page)).toHaveAttribute('id', 'p-med');
  for (const [name, id] of [[/Still exploring/, 'p-exp'], [/Engineering/, 'p-eng'], [/Medical/, 'p-med']] as const) {
    await page.getByRole('tab', { name }).click();
    await expect(visiblePanel(page)).toHaveAttribute('id', id); // let each switch finish, so its animation runs
  }
  expect(errors).toEqual([]);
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
    els.filter(e => !e.closest('[hidden]') && parseFloat(getComputedStyle(e).opacity) < .5).length);
  expect(hidden).toBe(0);
});

test('no horizontal overflow', async ({ page }) => {
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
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

test('stage picker: styled listbox drives the native select by mouse and keyboard', async ({ page }) => {
  await page.goto('/');
  const btn = page.getByRole('button', { name: /I'm exploring/ });
  await expect(btn).toHaveText('Engineering');
  await expect(page.locator('#stream')).toBeHidden();
  await btn.click();
  const list = page.getByRole('listbox', { name: "I'm exploring" });
  await expect(list).toBeVisible();
  await list.getByRole('option', { name: 'Medical' }).click();
  await expect(list).toBeHidden();
  await expect(btn).toHaveText('Medical');
  expect(await page.locator('#stream').inputValue()).toBe('med');
  await btn.focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  expect(await page.locator('#stream').inputValue()).toBe('exp');
  await expect(btn).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Escape');
  await expect(list).toBeHidden();
  await expect(btn).toBeFocused();
});

test('the atlas keeps its size and shape while the hero scrolls away', async ({ page }) => {
  await page.goto('/');
  const box = () => page.locator('.atlas-svg').evaluate(e => { const r = (e.querySelector('#r3') as SVGGraphicsElement).getBoundingClientRect(); return [r.width, r.height]; });
  await page.waitForTimeout(1500);
  const before = await box();
  await page.mouse.wheel(0, 500);
  await page.waitForTimeout(700);
  const after = await box();
  for (const i of [0, 1]) expect(Math.abs(after[i] - before[i])).toBeLessThan(before[i] * .1); // ring wobble only
});

test('orbs travel the rings, and hold still with reduced motion', async ({ page }) => {
  await page.goto('/');
  const orbs = page.locator('#orbits circle');
  await expect(orbs).toHaveCount(7);
  const at = () => orbs.first().evaluate(e => e.getAttribute('cx') + ',' + e.getAttribute('cy'));
  const a = await at(); await page.waitForTimeout(500);
  expect(await at()).not.toBe(a);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(200);
  const b = await at(); await page.waitForTimeout(500);
  expect(await at()).toBe(b);
});

test('section labels, brochure notes and footer notices stay off the page (OD-11)', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main .label, #scanner .note, .entities')).toHaveCount(0);
  await expect(page.locator('#scanner li')).toHaveCount(4);
  await expect(page.locator('footer')).not.toContainText(/pre-launch|every admission cycle/i);
});

test('reloading at the bottom of the page breaks no reveals', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/');
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(250);
  await page.reload();
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); // Firefox and WebKit may not restore the scroll position
  await expect(page.locator('#s05 [data-reveal]')).toHaveCSS('opacity', '1');
  expect(errors).toEqual([]);
});

test('no pause control on the page (owner decision)', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-motion-toggle]')).toHaveCount(0);
});
