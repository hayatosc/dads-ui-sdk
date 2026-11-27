import { expect, test } from '@playwright/test';

test('navigation links stay links while a disclosure toggles a nested list', async ({ page }) => {
  await page.goto('/?component=menu-list');
  const nav = page.getByRole('navigation', { name: 'デザインシステムの資料' });
  const current = nav.getByRole('link', { name: 'メニューリストの使用例' });
  await expect(current).toHaveAttribute('aria-current', 'page');
  await expect(current).toHaveCSS('font-weight', '700');
  await expect(current).toHaveCSS('min-height', '44px');
  const branch = nav.getByRole('button', { name: '公式ガイド' });
  await current.focus();
  await page.keyboard.press('Tab');
  await expect(branch).toBeFocused();
  await expect(branch).toHaveCSS('outline-width', '4px');
  await page.keyboard.press('Enter');
  await expect(branch).toHaveAttribute('aria-expanded', 'true');
  const link = nav.getByRole('link', { name: '概要', exact: true });
  await expect(link).toHaveAttribute(
    'href',
    'https://design.digital.go.jp/dads/components/menu-list/',
  );
  await expect(link).toHaveCSS('margin-left', '16px');
  await page.keyboard.press('Tab');
  await expect(link).toBeFocused();
  await page.keyboard.press('Tab');
  const usage = nav.getByRole('link', { name: '使い方' });
  await expect(usage).toBeFocused();
  await expect(usage).toHaveAttribute(
    'href',
    'https://design.digital.go.jp/dads/components/menu-list/usage/',
  );
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Space');
  await expect(branch).toHaveAttribute('aria-expanded', 'false');
  await expect(link).toBeHidden();
  await expect(branch).toBeFocused();
});
