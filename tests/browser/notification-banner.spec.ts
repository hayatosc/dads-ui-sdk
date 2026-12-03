import { expect, test } from '@playwright/test';

for (const route of ['/', '/vue/']) {
  test(`keeps the action palette local and above normal stylesheet declarations on ${route}`, async ({
    page,
  }) => {
    await page.goto(`${route}?component=notification-banner`);
    const link = page.getByRole('link', { name: '新しい受付時間を確認する' });
    await expect(link).toHaveCSS('background-color', 'rgb(0, 23, 193)');
    await page.addStyleTag({
      content: 'section[data-style][aria-labelledby] > div:has(> a) { --color-key-900: red; }',
    });
    await expect(link).toHaveCSS('background-color', 'rgb(0, 23, 193)');
    await page.addStyleTag({
      content: 'section[data-style][aria-labelledby] { --color-primitive-blue-900: green; }',
    });
    await expect(link).toHaveCSS('background-color', 'rgb(0, 128, 0)');
  });

  test(`preserves physical heading margins on ${route} in vertical writing`, async ({ page }) => {
    await page.goto(`${route}?component=notification-banner`);
    const heading = page.getByRole('heading', { name: /受付時間を変更します/ });
    await expect(heading).toBeVisible();
    await page.addStyleTag({
      content:
        '@layer components { section[data-style][aria-labelledby] > :is(h2, h3, h4, h5, h6) { writing-mode: vertical-rl; margin: 12px; } }',
    });
    await expect(heading).toHaveCSS('margin-top', '0px');
    await expect(heading).toHaveCSS('margin-bottom', '0px');
    await expect(heading).toHaveCSS('margin-left', '12px');
    await expect(heading).toHaveCSS('margin-right', '12px');
  });
}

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

test('Vue notification-banner example syncs storage across tabs without announcing or moving focus', async ({
  context,
  page,
}) => {
  const observer = await context.newPage();
  await Promise.all([
    page.goto('/vue/?component=notification-banner'),
    observer.goto('/vue/?component=notification-banner'),
  ]);

  const banner = page.getByRole('region', { name: /受付時間を変更します/ });
  const close = banner.getByRole('button', { name: '閉じる' });
  const restore = page.getByRole('button', { name: 'お知らせを再表示する' });
  const remoteBanner = observer.getByRole('region', { name: /受付時間を変更します/ });
  const remoteRestore = observer.getByRole('button', { name: 'お知らせを再表示する' });
  const remoteStatus = observer.getByRole('status');
  const remoteLink = observer
    .getByRole('navigation', { name: '部品見本' })
    .getByRole('link', { name: 'ノティフィケーションバナー', exact: true });
  await expect(remoteBanner).toBeVisible();
  await remoteLink.focus();
  await expect(remoteLink).toBeFocused();
  await expect(remoteStatus).toBeEmpty();

  await close.click();
  await expect(remoteBanner).toHaveCount(0);
  await expect(remoteRestore).toBeVisible();
  await expect(remoteLink).toBeFocused();
  await expect(remoteStatus).toBeEmpty();

  await restore.click();
  await expect(remoteBanner).toBeVisible();
  await expect(remoteRestore).toHaveCount(0);
  await expect(remoteLink).toBeFocused();
  await expect(remoteStatus).toBeEmpty();

  await close.click();
  await expect(remoteRestore).toBeVisible();
  await page.evaluate(() => localStorage.clear());
  await expect(remoteBanner).toBeVisible();
  await expect(remoteRestore).toHaveCount(0);
  await expect(remoteLink).toBeFocused();
  await expect(remoteStatus).toBeEmpty();
});
