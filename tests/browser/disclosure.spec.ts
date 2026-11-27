import { expect, test } from '@playwright/test';

test('details reveals supplementary information and supports keyboard return and collapse', async ({
  page,
}) => {
  await page.goto('/?component=disclosure');
  const summary = page.locator('details > summary').filter({ hasText: '資料の形式について' });
  const content = page.getByText('大きな文字で印刷した資料もご用意しています。');
  await expect(summary).toBeVisible();
  await expect(content).toBeHidden();
  await page.keyboard.press('Tab');
  await expect(summary).toBeFocused();
  await expect(summary).toHaveCSS('outline-width', '4px');
  await expect(summary).toHaveCSS('column-gap', '8px');
  await summary.press('Space');
  await expect(content).toBeVisible();
  await expect(summary.locator('svg')).toHaveCSS('rotate', '180deg');
  await page.keyboard.press('Tab');
  const back = page.getByRole('link', { name: '「資料の形式について」の先頭へ戻る' });
  await expect(back).toBeFocused();
  await back.press('Enter');
  await expect(summary).toBeFocused();
  await summary.press('Enter');
  await expect(content).toBeHidden();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: '部品の一覧に戻る' })).toBeFocused();
});
