import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { htmlLangOf, notFoundPages, sitemapPaths } from '../helpers';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

const pages = [...sitemapPaths(), ...notFoundPages];

test.describe('axe smoke test: zero violations on every route (PT + ES)', () => {
  for (const path of pages) {
    test(`axe ${path}`, async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      const summary = results.violations.map(
        (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
      );
      expect(summary, summary.join('\n')).toEqual([]);
    });
  }
});

test.describe('page structure', () => {
  for (const path of pages) {
    test(`structure ${path}`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('lang', htmlLangOf(path));
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('main#main')).toHaveCount(1);
      // Skip link is the first focusable element and moves focus to <main>.
      await page.keyboard.press('Tab');
      const skip = page.locator('.skip-link');
      await expect(skip).toBeFocused();
      const outline = await skip.evaluate((el) => getComputedStyle(el).outlineStyle);
      expect(outline).not.toBe('none');
      await page.keyboard.press('Enter');
      await expect(page.locator('main#main')).toBeFocused();
    });
  }
});

test('header fits the viewport (no horizontal overflow)', async ({ page }) => {
  for (const width of [320, 360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(0);
    const toggleOrNav = page.locator('[data-menu-open]:visible, .header__nav:visible').first();
    const box = await toggleOrNav.boundingBox();
    expect((box?.x ?? 0) + (box?.width ?? 0), `header cut off at ${width}px`).toBeLessThanOrEqual(
      width,
    );
  }
});

test('interactive targets in header, menus and footer are at least 44×44px', async ({ page }) => {
  for (const path of ['/', '/es/']) {
    await page.goto(path);
    const small = await page
      .locator('header a, header button, footer a, .btn, .lang a')
      .evaluateAll((els) =>
        els
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44);
          })
          .map((el) => `${el.tagName} "${(el.textContent ?? '').trim()}"`),
      );
    expect(small, `${path}: ${small.join(', ')}`).toEqual([]);
  }
});
