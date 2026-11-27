import { expect, test } from '@playwright/test';

test('identifies the non-dismissible alert and links only the explicit action', async ({
  page,
}) => {
  await page.goto('/?component=emergency-banner');
  const article = page.getByRole('article', { name: '【緊急】訓練による窓口閉鎖のお知らせ' });
  const heading = article.getByRole('heading', {
    name: '【緊急】訓練による窓口閉鎖のお知らせ',
    level: 2,
  });
  const message = article.getByText('防災訓練のため、本庁舎の窓口を一時閉鎖しています。');
  const link = article.getByRole('link', { name: '臨時窓口を確認する' });
  await expect(heading).toBeVisible();
  await expect(heading.or(message).or(link)).toHaveText([
    '【緊急】訓練による窓口閉鎖のお知らせ',
    '防災訓練のため、本庁舎の窓口を一時閉鎖しています。',
    '臨時窓口を確認する',
  ]);
  await expect(article.locator('time')).toHaveAttribute('datetime', '2026-09-01T09:00:00+09:00');
  await expect(article).toHaveCSS('border-top-width', '6px');
  await expect(article).toHaveCSS('border-top-color', 'rgb(251, 91, 1)');
  await expect(article.getByRole('button')).toHaveCount(0);
  await message.click();
  await expect(page).not.toHaveURL(/#temporary-counter$/);
  await link.focus();
  await link.press('Enter');
  await expect(page.locator('#temporary-counter')).toBeFocused();
  await expect(page).toHaveURL(/#temporary-counter$/);
});
