import { expect, test } from '@playwright/test';

test('legacy bottom navigation stays in flow and identifies the selected destination', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/?component=bottom-navigation');
  const nav = page.getByRole('navigation', { name: '既存サイトのメニュー' });
  const news = nav.getByRole('link', { name: 'お知らせ' });
  const hours = nav.getByRole('link', { name: '受付時間' });
  await expect(page.getByText(/新規の画面では上部のナビゲーション/)).toBeVisible();
  await expect(nav).toHaveCSS('position', 'static');
  await expect(news).toHaveAttribute('aria-current', 'page');
  await expect(news).toHaveCSS('border-top-width', '4px');
  await page.keyboard.press('Tab');
  await expect(news).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(hours).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: '受付時間' })).toBeVisible();
  await expect(hours).toHaveAttribute('aria-current', 'page');
  await expect(news).not.toHaveAttribute('aria-current', 'page');
});

test('the catalogue links to the deprecated example without mounting the control', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('a[href="?component=bottom-navigation"]')).toBeVisible();
  await expect(page.locator('.dads-bottom-navigation')).toHaveCount(0);
});

test('the Vue catalogue labels the deprecated example without mounting the control', async ({
  page,
}) => {
  await page.goto('/vue/');
  const nav = page.getByRole('navigation', { name: '部品見本' });
  const link = nav.getByRole('link', { name: /^ボトムナビゲーション/ });
  const label = /^ボトムナビゲーション\s*（非推奨）$/;
  await expect(link).toHaveAccessibleName(label);
  await expect(link).toHaveText(label, { useInnerText: true });
  await expect(link).toHaveAttribute('href', '?component=bottom-navigation');
  await expect(nav.getByRole('link', { name: '見出し', exact: true })).toBeVisible();
  await expect(page.locator('.dads-bottom-navigation')).toHaveCount(0);
});
