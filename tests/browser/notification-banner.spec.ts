import { expect, test } from '@playwright/test';

test('Vue notification-banner example syncs storage across tabs without announcing or moving focus', async ({
  context,
  page,
}) => {
  const observer = await context.newPage();
  await Promise.all([
    page.goto('/preview/vue/notification-banner'),
    observer.goto('/preview/vue/notification-banner'),
  ]);

  const banner = page.getByRole('region', { name: /受付時間を変更します/ });
  const close = banner.getByRole('button', { name: '閉じる' });
  const restore = page.getByRole('button', { name: 'お知らせを再表示する' });
  const remoteBanner = observer.getByRole('region', { name: /受付時間を変更します/ });
  const remoteRestore = observer.getByRole('button', { name: 'お知らせを再表示する' });
  const remoteStatus = observer.getByRole('status');
  const remoteLink = remoteBanner.getByRole('link', { name: '新しい受付時間を確認する' });
  await expect(remoteBanner).toBeVisible();
  await remoteLink.focus();
  await expect(remoteLink).toBeFocused();
  await expect(remoteStatus).toBeEmpty();

  await close.click();
  await expect(remoteBanner).toHaveCount(0);
  await expect(remoteRestore).toBeVisible();
  await expect(remoteStatus).toBeEmpty();

  await restore.click();
  await expect(remoteBanner).toBeVisible();
  await expect(remoteRestore).toHaveCount(0);
  await expect(remoteStatus).toBeEmpty();

  await close.click();
  await expect(remoteRestore).toBeVisible();
  await page.evaluate(() => localStorage.clear());
  await expect(remoteBanner).toBeVisible();
  await expect(remoteRestore).toHaveCount(0);
  await expect(remoteStatus).toBeEmpty();
});
