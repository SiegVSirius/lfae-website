import { expect, test } from '@playwright/test';
import { localeOf, sitemapPaths } from '../helpers';

const paths = sitemapPaths();

test.describe('SEO head and language switcher on every page', () => {
  for (const path of paths) {
    test(`head + switcher ${path}`, async ({ page }) => {
      await page.goto(path);
      const locale = localeOf(path);
      const other = locale === 'pt' ? 'es' : 'pt';

      // Self-canonical.
      const canonical = await page.locator('link[rel=canonical]').getAttribute('href');
      expect(new URL(canonical ?? '').pathname).toBe(path);

      // hreflang: self + x-default (→ pt).
      const hreflangs = await page
        .locator('link[rel=alternate][hreflang]')
        .evaluateAll((els) =>
          Object.fromEntries(
            els.map((e) => [
              e.getAttribute('hreflang'),
              new URL(e.getAttribute('href') ?? '').pathname,
            ]),
          ),
        );
      expect(hreflangs[locale]).toBe(path);
      expect(hreflangs['x-default']).toBeDefined();

      // OG + Twitter basics, meta description.
      await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
      await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
      await expect(page.locator('meta[name="twitter:card"]')).toHaveCount(1);
      const description = await page.locator('meta[name=description]').getAttribute('content');
      expect(description?.length ?? 0).toBeGreaterThan(20);

      // Footer switcher: link to the other locale = its hreflang alternate, or its home + fallback.
      const link = page.locator(`footer [data-lang-link="${other}"]`);
      await expect(link).toHaveAttribute('hreflang', other);
      const href = await link.getAttribute('href');
      if (hreflangs[other]) {
        expect(href).toBe(hreflangs[other]);
        await expect(link).not.toHaveAttribute('data-fallback', 'true');
      } else {
        expect(href).toBe(other === 'pt' ? '/' : `/${other}/`);
        await expect(link).toHaveAttribute('data-fallback', 'true');
      }
    });
  }
});

test('switcher round trip: PT → ES → PT lands on the same page', async ({ page }) => {
  await page.goto('/sobre-nos/cremos/');
  const toggle = page.locator('header .lang__toggle');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.locator('header [data-lang-link="es"]').click();
  await expect(page).toHaveURL(/\/es\/sobre-nosotros\/creencias\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'es-ES');
  await page.locator('header .lang__toggle').click();
  await page.locator('header [data-lang-link="pt"]').click();
  await expect(page).toHaveURL(/\/sobre-nos\/cremos\/$/);
});

test('language menu: keyboard opens it, Esc closes it and returns focus', async ({ page }) => {
  await page.goto('/');
  const toggle = page.locator('header .lang__toggle');
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#lang-menu')).toBeVisible();
  await expect(page.locator('#lang-menu [aria-current="true"]')).toContainText('Português');
  await page.keyboard.press('Tab');
  await expect(page.locator('header [data-lang-link="es"]')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#lang-menu')).toBeHidden();
  await expect(toggle).toBeFocused();
});

test('untranslated page: switcher falls back to the other home and says so', async ({ page }) => {
  // Find any PT page without an ES alternate (the sample event is PT-only in Phase 1).
  const ptPaths = paths.filter((p) => localeOf(p) === 'pt');
  let found: string | undefined;
  for (const p of ptPaths) {
    await page.goto(p);
    if ((await page.locator('link[rel=alternate][hreflang=es]').count()) === 0) {
      found = p;
      break;
    }
  }
  test.skip(!found, 'No untranslated page in current content.');
  const link = page.locator('footer [data-lang-link="es"]');
  await expect(link).toHaveAttribute('href', '/es/');
  await expect(link).toHaveAttribute('data-fallback', 'true');
  await expect(link.locator('.lang__note')).toBeVisible();
});

test('events page shows the empty state when there are no upcoming events', async ({ page }) => {
  for (const path of ['/eventos/', '/es/eventos/']) {
    await page.goto(path);
    const cards = await page.locator('main .card').count();
    if (cards === 0) {
      await expect(page.locator('[data-empty-state]')).toBeVisible();
      await expect(page.locator('[data-empty-state] h2')).not.toBeEmpty();
    } else {
      await expect(page.locator('[data-empty-state]')).toHaveCount(0);
    }
  }
  // The Home "next events" section mirrors the events list: hidden when there are none.
  await page.goto('/');
  const homeEvents = await page.locator('[data-next-events]').count();
  await page.goto('/eventos/');
  const listed = await page.locator('main .card').count();
  expect(homeEvents).toBe(listed > 0 ? 1 : 0);
});

test('localized 404 pages', async ({ page }) => {
  const res = await page.goto('/esta-pagina-nao-existe/');
  expect(res?.status()).toBe(404);
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-PT');
  await expect(page.locator('[data-not-found]')).toBeVisible();

  await page.goto('/es/404.html');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es-ES');
  await expect(page.locator('h1')).toHaveText('Página no encontrada');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
});
