import { expect, test, type Page } from '@playwright/test';
import { notFoundPages, sitemapPaths } from '../helpers';

// Desktop project only (the mobile project runs menu/a11y specs).
const pages = [...sitemapPaths(), ...notFoundPages];
const WIDTHS = [360, 390, 768, 1024, 1440];

test('no horizontal scrolling on any page at 360/390/768/1024/1440px', async ({ page }) => {
  test.setTimeout(240_000);
  const overflow: string[] = [];
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of pages) {
      await page.goto(path);
      const extra = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      if (extra > 0) overflow.push(`${path} @${width}px (+${extra}px)`);
    }
  }
  expect(overflow).toEqual([]);
});

test('Content Security Policy: present and nothing blocked on any page', async ({ page }) => {
  test.setTimeout(120_000);
  const blocked: string[] = [];
  page.on('console', (m) => {
    if (/Content Security Policy|Refused to/i.test(m.text()))
      blocked.push(`${page.url()}: ${m.text()}`);
  });
  for (const path of pages) {
    await page.goto(path);
    await expect(page.locator('meta[http-equiv="content-security-policy"]')).toHaveCount(1);
    // Interact once so page scripts run (menus, filters, copy buttons are already wired on load).
    await page.mouse.move(10, 10);
  }
  expect(blocked).toEqual([]);
});

test.describe('filters (CSS-only radio chips)', () => {
  test('churches: filter by country with keyboard, count announced', async ({ page }) => {
    await page.goto('/igrejas/');
    const items = page.locator('[data-filter-item]');
    const visible = () => items.filter({ visible: true }).count();
    expect(await visible()).toBe(9);

    await page.getByRole('radio', { name: 'Espanha' }).check();
    expect(await visible()).toBe(3);
    await expect(page.locator('[data-filter-status]')).toHaveText('3 resultados');

    // Arrow keys move through the radio group.
    await page.getByRole('radio', { name: 'Espanha' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('radio', { name: 'Portugal' })).toBeChecked();
    expect(await visible()).toBe(5);

    await page.getByRole('radio', { name: 'Alemanha' }).check();
    expect(await visible()).toBe(1);
    await page.getByRole('radio', { name: 'Todos os países' }).check();
    expect(await visible()).toBe(9);
  });

  test('resources: filter by type (ES)', async ({ page }) => {
    await page.goto('/es/recursos/');
    const items = page.locator('[data-filter-item]');
    await page.getByRole('radio', { name: 'Conferencias' }).check();
    expect(await items.filter({ visible: true }).count()).toBe(5);
    await page.getByRole('radio', { name: 'Todos' }).check();
    expect(await items.filter({ visible: true }).count()).toBe(14);
  });

  test('resource links open Google Drive in a new tab and say so', async ({ page }) => {
    await page.goto('/recursos/');
    const link = page.locator('[data-filter-item] .card__link').first();
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', /noopener/);
    await expect(link).toContainText('novo separador');
  });
});

test.describe('Give page', () => {
  test('FAQ accordion opens with the keyboard', async ({ page }) => {
    await page.goto('/ofertar/');
    const first = page.locator('[data-faq] details').first();
    await expect(first).not.toHaveAttribute('open', '');
    await first.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(first).toHaveAttribute('open', '');
  });

  test('copy buttons copy IBAN / MB WAY and confirm accessibly', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/ofertar/');
    const btn = page.getByRole('button', { name: 'Copiar IBAN' });
    await expect(btn).toBeVisible();
    await btn.click();
    await expect(page.getByRole('status').filter({ hasText: 'IBAN copiado' })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      'PT50 0045 8700 4040 4735 3284 8',
    );
    await page.getByRole('button', { name: 'Copiar número' }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('+351 912 575 548');
  });
});

test.describe('Contact form (UI only)', () => {
  test('empty submit shows a focused error summary and inline errors', async ({ page }) => {
    await page.goto('/contacto/');
    await page.getByRole('button', { name: 'Enviar mensagem' }).click();
    const summary = page.locator('[data-error-summary]');
    await expect(summary).toBeVisible();
    await expect(summary).toBeFocused();
    await expect(summary.locator('li')).toHaveCount(4);
    for (const id of ['cf-name', 'cf-email', 'cf-message', 'cf-consent']) {
      await expect(page.locator(`#${id}`)).toHaveAttribute('aria-invalid', 'true');
      await expect(page.locator(`#${id}`)).toHaveAttribute('aria-describedby', `${id}-error`);
    }
    // Links in the summary move focus to the field.
    await summary.locator('a').first().click();
    await expect(page.locator('#cf-name')).toBeFocused();
  });

  /** Stubs Turnstile (no third-party request in tests) and the Worker endpoint. */
  const mockBackend = async (page: Page, status: number, body: object) => {
    const posts: string[] = [];
    await page.route('https://challenges.cloudflare.com/**', (route) =>
      route.fulfill({
        contentType: 'text/javascript',
        body: `window.turnstile = { render(el, o) { setTimeout(() => o.callback('test-token'), 10); return 'w1'; }, reset() {} };`,
      }),
    );
    await page.route('**/api/contact', async (route) => {
      posts.push(route.request().postData() ?? '');
      await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
    });
    return posts;
  };

  const fillValid = async (page: Page) => {
    await page.getByRole('textbox', { name: 'Nombre' }).fill('Ana');
    await page.getByLabel('Correo electrónico').fill('ana@ejemplo.es');
    await page.getByRole('textbox', { name: 'Mensaje' }).fill('Hola');
    await page.getByRole('checkbox').check();
  };

  test('invalid email is reported; a valid form is sent and confirmed', async ({ page }) => {
    const posts = await mockBackend(page, 200, { ok: true });
    await page.goto('/es/contacto/');
    await fillValid(page);
    await page.getByLabel('Correo electrónico').fill('ana@');
    await page.getByRole('button', { name: 'Enviar mensaje' }).click();
    await expect(page.locator('#cf-email-error')).toBeVisible();
    await expect(page.locator('[data-error-summary] li')).toHaveCount(1);
    expect(posts).toHaveLength(0);

    await page.getByLabel('Correo electrónico').fill('ana@ejemplo.es');
    await page.getByRole('button', { name: 'Enviar mensaje' }).click();
    await expect(page.locator('[data-error-summary]')).toBeHidden();
    await expect(page.getByRole('status')).toContainText('Tu mensaje se ha enviado');
    expect(posts).toHaveLength(1);
    expect(posts[0]).toContain('test-token');
    expect(posts[0]).toContain('ana@ejemplo.es');
    await expect(page.getByRole('textbox', { name: 'Nombre' })).toHaveValue('');
  });

  test('server answers are shown: unavailable, field errors', async ({ page }) => {
    await mockBackend(page, 503, { ok: false, error: 'unavailable' });
    await page.goto('/es/contacto/');
    await fillValid(page);
    await page.getByRole('button', { name: 'Enviar mensaje' }).click();
    await expect(page.getByRole('status')).toContainText('aún no está activo');
    await expect(page.locator('[data-form-status] a[href^="mailto:"]')).toBeVisible();

    await page.unroute('**/api/contact');
    await page.route('**/api/contact', (route) =>
      route.fulfill({
        status: 422,
        contentType: 'application/json',
        body: JSON.stringify({ ok: false, error: 'invalid', fields: { message: 'tooLong' } }),
      }),
    );
    await page.getByRole('button', { name: 'Enviar mensaje' }).click();
    await expect(page.locator('#cf-message-error')).toHaveText('El texto es demasiado largo.');
    await expect(page.locator('[data-error-summary]')).toBeFocused();
  });

  test('honeypot is hidden from people and the tab order', async ({ page }) => {
    await page.goto('/contacto/');
    await expect(page.locator('#cf-website')).toHaveAttribute('tabindex', '-1');
    const box = page.locator('.form__hp');
    await expect(box).toHaveAttribute('aria-hidden', 'true');
    expect(await box.evaluate((el) => el.getBoundingClientRect().width)).toBeLessThanOrEqual(1);
  });
});

test.describe('events', () => {
  test('event detail offers a valid .ics file', async ({ page, request }) => {
    await page.goto('/eventos/');
    const firstEvent = page.locator('main .card__link').first();
    test.skip((await firstEvent.count()) === 0, 'No upcoming events in current content.');
    await firstEvent.click();
    const ics = page.locator('a[download][href$=".ics"]');
    await expect(ics).toHaveCount(1);
    const res = await request.get((await ics.getAttribute('href')) ?? '');
    expect(res.ok()).toBe(true);
    const body = await res.text();
    expect(body).toMatch(/^BEGIN:VCALENDAR\r\n/);
    expect(body).toMatch(/DTSTART;VALUE=DATE:\d{8}\r\n/);
    expect(body).toMatch(/END:VCALENDAR\r\n$/);
  });
});

test('legal pages: table of contents links point to real headings', async ({ page }) => {
  for (const path of ['/politica-de-privacidade/', '/es/terminos-de-servicio/']) {
    await page.goto(path);
    const hrefs = await page
      .locator('.toc a')
      .evaluateAll((as) => as.map((a) => a.getAttribute('href') ?? ''));
    expect(hrefs.length).toBeGreaterThan(10);
    for (const href of hrefs) {
      await expect(page.locator(`[id="${href.slice(1)}"]`)).toHaveCount(1);
    }
    await expect(page.locator('main')).toContainText(/Última (atualização|actualización)/);
  }
});

test('detail pages have breadcrumbs ending in the current page', async ({ page }) => {
  for (const path of ['/igrejas/lisboa/', '/ferramentas/ceape/', '/sobre-nos/cremos/']) {
    await page.goto(path);
    const current = page.locator('nav.crumbs [aria-current="page"]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveText((await page.locator('h1').textContent()) ?? '');
  }
});
