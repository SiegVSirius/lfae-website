import { expect, test } from '@playwright/test';

test.describe('mobile menu (dialog)', () => {
  test.beforeEach(async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'Mobile viewport only');
    await page.goto('/');
  });

  test('opens, traps focus, closes with Esc and returns focus', async ({ page }) => {
    const toggle = page.locator('[data-menu-open]');
    const dialog = page.locator('#mobile-menu');
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toHaveAttribute('aria-controls', 'mobile-menu');
    await expect(toggle).toHaveAccessibleName(/Menu/);

    await toggle.click();
    await expect(dialog).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');

    // Focus stays inside the dialog while tabbing through all its controls and beyond.
    const focusables = await dialog.locator('a, button').count();
    for (let i = 0; i < focusables + 3; i++) {
      await page.keyboard.press('Tab');
      const inside = await page.evaluate(
        () => document.getElementById('mobile-menu')?.contains(document.activeElement) ?? false,
      );
      expect(inside).toBe(true);
    }

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();
  });

  test('close button and navigation links work', async ({ page }) => {
    await page.locator('[data-menu-open]').click();
    await page.locator('[data-menu-close]').click();
    await expect(page.locator('#mobile-menu')).toBeHidden();

    await page.locator('[data-menu-open]').click();
    await page.locator('#mobile-menu').getByRole('link', { name: 'Igrejas' }).click();
    await expect(page).toHaveURL(/\/igrejas\/$/);
  });

  test('menu offers Give and both languages', async ({ page }) => {
    await page.locator('[data-menu-open]').click();
    const dialog = page.locator('#mobile-menu');
    await expect(dialog.getByRole('link', { name: 'Ofertar' })).toBeVisible();
    await expect(dialog.locator('[data-lang-link="es"]')).toBeVisible();
    // Launch scope: Programs = CEAPE + Immersion only, no Photos (DECISIONS §7/§8).
    await expect(dialog.getByRole('link', { name: 'CEAPE' })).toBeVisible();
    await expect(dialog.getByRole('link', { name: 'Imersão' })).toBeVisible();
    await expect(dialog.getByRole('link', { name: /Fotos|Galeria/ })).toHaveCount(0);
  });
});

test.describe('desktop navigation', () => {
  test.beforeEach(async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'Desktop viewport only');
    await page.goto('/');
  });

  test('submenu disclosure: toggle, Esc closes and returns focus', async ({ page }) => {
    await expect(page.locator('[data-menu-open]')).toBeHidden();
    const toggle = page.locator('[aria-controls="subnav-programs"]');
    const panel = page.locator('#subnav-programs');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(panel).toBeHidden();

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(panel.getByRole('link', { name: 'CEAPE' })).toBeVisible();
    await expect(panel.getByRole('link')).toHaveCount(3); // all programs + CEAPE + Immersion

    await panel.getByRole('link', { name: 'CEAPE' }).focus();
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(toggle).toBeFocused();
  });

  test('header is sticky and Give is always visible', async ({ page }) => {
    await page.mouse.wheel(0, 2000);
    await expect(page.locator('header.header')).toBeInViewport();
    await expect(page.locator('header .header__give')).toBeVisible();
  });
});
