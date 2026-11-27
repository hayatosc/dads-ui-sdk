import { expect, test } from '@playwright/test';

test('announces dismissal, remembers it and supports keyboard restoration', async ({ page }) => {
  await page.goto('/?component=notification-banner');
  const banner = page.getByRole('region', { name: /受付時間を変更します/ });
  await expect(banner.getByRole('img', { name: 'インフォメーション' })).toBeVisible();
  await expect(banner).toHaveCSS('border-top-width', '3px');
  await expect(banner).toHaveCSS('border-radius', '12px');
  const link = banner.getByRole('link', { name: '新しい受付時間を確認する' });
  await expect(page.locator('body')).toBeFocused();
  await expect(link).toHaveCSS('min-height', '48px');
  const body = await banner.getByText('来庁前に新しい受付時間をご確認ください。').boundingBox();
  if (!body) throw new Error('Expected the message inside the stretched link area');
  await page.mouse.click(body.x + 2, body.y + 2);
  await expect(page).toHaveURL(/#counter-hours$/);
  const close = banner.getByRole('button', { name: '閉じる' });
  await link.focus();
  await page.keyboard.press('Shift+Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('お知らせを閉じました。');
  const restore = page.getByRole('button', { name: 'お知らせを再表示する' });
  await expect(restore).toBeFocused();
  await page.reload();
  await expect(banner).toHaveCount(0);
  await restore.focus();
  await restore.press('Enter');
  await expect(banner).toBeVisible();
  await expect(close).toBeFocused();
  await expect(page.getByRole('status')).toHaveText(
    'お知らせを再表示しました。受付時間を変更します。',
  );
});
