import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// NFR-A11Y-01: zero serious or critical axe violations on every template (WCAG 2.2 AA rule set).
for (const path of ['/', '/colleges/sample-engineering-college/', '/404.html']) {
  for (const reduced of [false, true]) {
    test(`axe: ${path}${reduced ? ' (reduced motion)' : ''}`, async ({ page }) => {
      if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      // scroll through so every reveal reaches its final state before scanning
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += innerHeight * .6) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); }
        scrollTo(0, 0);
      });
      await page.waitForTimeout(1500);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      const blocking = violations.filter(v => v.impact === 'serious' || v.impact === 'critical');
      expect(blocking.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).slice(0, 3).join(' | ')}`)).toEqual([]);
    });
  }
}
