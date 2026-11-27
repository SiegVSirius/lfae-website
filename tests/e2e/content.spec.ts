import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { sitemapPaths } from '../helpers';

const dist = join(process.cwd(), 'dist');

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return htmlFiles(full);
    return name.endsWith('.html') ? [full] : [];
  });
}

// Runs in the desktop project only (the mobile project matches menu/a11y specs).
test.describe('production content (Phase 2)', () => {
  test('no sample entries or placeholder text in the production build', () => {
    const offenders = htmlFiles(dist).filter((file) => {
      const html = readFileSync(file, 'utf8');
      return /\[Exemplo\]|\[Ejemplo\]|exemplo-conferencia|Página provisória|Página provisional/.test(
        html,
      );
    });
    expect(offenders.map((f) => f.slice(dist.length))).toEqual([]);
  });

  test('every page has a meta description of at most 155 characters', async ({ page }) => {
    const tooLong: string[] = [];
    for (const path of sitemapPaths()) {
      await page.goto(path);
      const d = (await page.locator('meta[name=description]').getAttribute('content')) ?? '';
      if (d.length === 0 || d.length > 155) tooLong.push(`${path} (${d.length})`);
    }
    expect(tooLong).toEqual([]);
  });

  test('nine churches are listed in each language', async ({ page }) => {
    for (const path of ['/igrejas/', '/es/iglesias/']) {
      await page.goto(path);
      await expect(page.locator('main .card')).toHaveCount(9);
    }
  });

  test('payment details are shown exactly as published', async ({ page }) => {
    for (const path of ['/ofertar/', '/es/ofrendar/']) {
      await page.goto(path);
      const main = page.locator('main');
      await expect(main).toContainText('PT50 0045 8700 4040 4735 3284 8');
      await expect(main).toContainText('+351 912 575 548');
      await expect(
        main.locator('a[href="https://donate.stripe.com/8wM7vp3YEa8XaDC144"]'),
      ).toHaveCount(1);
    }
  });

  test('all 14 resource links point to Google Drive', async ({ page }) => {
    for (const path of ['/recursos/', '/es/recursos/']) {
      await page.goto(path);
      const hrefs = await page
        .locator('main .card a')
        .evaluateAll((as) => as.map((a) => a.getAttribute('href') ?? ''));
      expect(hrefs).toHaveLength(14);
      expect(hrefs.every((h) => h.startsWith('https://drive.google.com/'))).toBe(true);
    }
  });

  test('statement of faith has ten points in each language', async ({ page }) => {
    for (const path of ['/sobre-nos/cremos/', '/es/sobre-nosotros/creencias/']) {
      await page.goto(path);
      await expect(page.locator('main .prose ol > li')).toHaveCount(10);
    }
  });
});
