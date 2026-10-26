import { expect, test } from '@playwright/test';

const DIR = '/colleges/';
const RVCE = '/colleges/karnataka/rv-college-of-engineering/';
const rows = (page: import('@playwright/test').Page) => page.locator('#list > li:not([hidden])');

test.describe('directory (§12.3)', () => {
  test('lists every catalogue college, each linking to its record', async ({ page }) => {
    await page.goto(DIR);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Engineering colleges');
    await expect(rows(page)).toHaveCount(15);
    await expect(page.getByRole('status')).toHaveText('15 colleges');
    await expect(page.getByRole('link', { name: 'RV College of Engineering' })).toHaveAttribute('href', RVCE);
  });

  test('search, filters and sort change results and the shareable URL', async ({ page }) => {
    await page.goto(DIR);
    await page.getByLabel('Search', { exact: true }).fill('mysuru');
    await expect(rows(page)).toHaveCount(1);
    await expect(page).toHaveURL(/\?q=mysuru$/);
    await page.getByLabel('Search', { exact: true }).fill('');
    await page.getByLabel('State', { exact: true }).selectOption('Tamil Nadu');
    await expect(rows(page)).toHaveCount(2);
    await expect(page.getByRole('status')).toHaveText('2 of 15 colleges');
    await page.getByLabel('Institution type', { exact: true }).selectOption('iit');
    await expect(rows(page)).toHaveCount(1);
    await expect(page).toHaveURL(/state=Tamil\+Nadu&type=iit/);
    await page.getByRole('button', { name: 'Clear filters' }).first().click();
    await expect(rows(page)).toHaveCount(15);
    await expect(page).toHaveURL(/\/colleges\/$/);
    await page.getByLabel('Sort by', { exact: true }).selectOption('fee');
    await expect(rows(page).first()).toContainText('The National Institute of Engineering'); // ₹47,100 a year on aided KCET seats, lowest published
    await expect(rows(page).last()).toContainText('contact the college to confirm');
  });

  test('a shared link opens with its filters applied; branch filter narrows to real programmes', async ({ page }) => {
    await page.goto(`${DIR}?branch=aerospace&sort=location`);
    await expect(page.getByLabel('Branch', { exact: true })).toHaveValue('aerospace');
    await expect(rows(page)).toHaveCount(4); // RVCE, MSRIT, IIT Madras, IIT Bombay offer an aerospace-group programme
    await expect(page.getByLabel('State', { exact: true }).locator('option[value="Delhi"]')).toHaveText('Delhi (0)');
  });

  test('empty state offers a way back', async ({ page }) => {
    await page.goto(`${DIR}?q=underwater+basket`);
    await expect(rows(page)).toHaveCount(0);
    await expect(page.getByText('No college matches all of these filters.')).toBeVisible();
    await page.locator('#empty').getByRole('button', { name: 'Clear filters' }).click();
    await expect(rows(page)).toHaveCount(15);
  });

  test('header marks the current section', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop navigation');
    await page.goto(DIR);
    await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Explore colleges' })).toHaveAttribute('aria-current', 'page');
  });
});

test.describe('college record (§12.2)', () => {
  test('identity, official website and sourced facts', async ({ page }) => {
    await page.goto(RVCE);
    await expect(page.getByRole('heading', { level: 1, name: 'RV College of Engineering' })).toBeVisible();
    const site = page.locator('.loc').getByRole('link', { name: /Official website: rvce\.edu\.in/ });
    await expect(site).toHaveAttribute('href', 'https://rvce.edu.in/');
    await expect(site).toHaveAttribute('rel', 'noopener');
    // every [n] reference resolves to an entry in the source list
    for (const href of await page.locator('a.ref').evaluateAll(as => as.map(a => a.getAttribute('href')))) {
      await expect(page.locator(href!)).toHaveCount(1);
    }
    await expect(page.locator('#h-src + ol > li')).not.toHaveCount(0);
  });

  test('fees are per route and year, labelled for what they cover, with honest gaps', async ({ page }) => {
    await page.goto(RVCE);
    const fees = page.locator('#fees');
    await expect(fees).toContainText('₹1,20,320 or ₹1,30,320 a year');
    const cse = fees.locator('tr', { hasText: /^Computer Science and Engineering(?! \()/ });
    await expect(cse).toContainText('₹36,00,000 in year 1, then ₹13,00,000 a year');
    await expect(cse).toContainText('Total: ₹75,00,000 over 4 years');
    await expect(cse).toContainText('Tuition only');
    await expect(cse).toContainText('Not included: Other fees of about ₹65,000 a year');
    // COMEDK has no verified published fee for RVCE: say so, never invent a figure
    await expect(fees.locator('.route-fees', { hasText: 'COMEDK UGET' })).toContainText('Contact the college to confirm.');
    await expect(page.locator('[data-valid-until]').first()).toBeAttached();
  });

  test('a college with no verified fees shows no figures at all', async ({ page }) => {
    await page.goto('/colleges/delhi/iit-delhi/');
    await expect(page.locator('#fees')).toContainText('Contact the college to confirm.');
    await expect(page.locator('#fees')).not.toContainText('₹');
  });

  test('course enquiry carries the college and course into the form', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' }); // no reveal under the click: this test is about the context
    await page.goto(RVCE);
    await page.getByRole('link', { name: 'Ask about B.E. Computer Science and Engineering', exact: true }).click();
    await expect(page).toHaveURL(/college=rv-college-of-engineering&course=computer-science-and-engineering/);
    await expect(page.getByText('About: RVCE · B.E. Computer Science and Engineering')).toBeVisible();
    await expect(page.getByLabel('Pathway', { exact: true })).toHaveValue('engineering');
  });

  test('related colleges share the state; unknown records are a 404', async ({ page }) => {
    await page.goto(RVCE);
    await expect(page.locator('.near li')).not.toHaveCount(0);
    for (const a of await page.locator('.near h3 a').all()) await expect(a).toHaveAttribute('href', /^\/colleges\/karnataka\//);
    const res = await page.goto('/colleges/karnataka/no-such-college/');
    expect(res?.status()).toBe(404);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the directory lists every college and hides controls that need JS', async ({ page }) => {
    await page.goto(DIR);
    await expect(page.locator('#list > li')).toHaveCount(15);
    await expect(page.locator('#filters')).toBeHidden();
  });
});
