import { expect, test } from '@playwright/test';

test('page navigation follows real page URLs and omits unavailable controls', async ({ page }) => {
  await page.goto('/?component=page-navigation');
  const nav = page.getByRole('navigation', { name: '質問のページ' });
  const previous = nav.getByRole('link', { name: '前のページ' });
  const next = nav.getByRole('link', { name: '次のページ' });
  await expect(previous).toHaveCount(0);
  await expect(next).toHaveCSS('min-height', '56px');
  await expect(nav).toContainText('1 / 3');
  await page.keyboard.press('Tab');
  await expect(next).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'よくある質問：受付時間について' })).toBeVisible();
  await expect(nav).toContainText('2 / 3');
  await expect(previous).toHaveAttribute('href', '?component=page-navigation&page=1');
  await expect(next).toHaveAttribute('href', '?component=page-navigation&page=3');
  await next.click();
  await expect(nav).toContainText('3 / 3');
  await expect(next).toHaveCount(0);
  await previous.click();
  await expect(nav).toContainText('2 / 3');
});
