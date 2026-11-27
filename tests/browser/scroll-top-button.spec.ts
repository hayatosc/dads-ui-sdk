import { expect, test } from '@playwright/test';

test('legacy scroll-top button returns both viewport and keyboard focus to the top', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 480 });
  await page.goto('/?component=scroll-top-button');
  const button = page.getByRole('button', { name: 'ページの先頭へ戻る' });
  await expect(page.getByText(/既存画面の保守用/)).toBeVisible();
  await expect(button).toHaveCSS('height', '56px');
  await expect(button).toHaveCSS('position', 'static');
  await button.scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
  await button.press('Enter');
  await expect(page.getByRole('heading', { name: '資料の読み方' })).toBeFocused();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('the catalogue links to the deprecated example without mounting the control', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('a[href="?component=scroll-top-button"]')).toBeVisible();
  await expect(page.locator('.dads-scroll-top-button')).toHaveCount(0);
});

test('the Vue catalogue links to the scroll-top example without mounting it on landing', async ({
  page,
}) => {
  await page.goto('/vue/');
  const link = page.locator('a[href="?component=scroll-top-button"]');
  await expect(link).toHaveAccessibleName(/（非推奨）$/);
  await expect(link).toBeVisible();
  await expect(page.locator('.dads-scroll-top-button')).toHaveCount(0);
});
