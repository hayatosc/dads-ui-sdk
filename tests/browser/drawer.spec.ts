import { expect, test } from '@playwright/test';

test('a right drawer blocks the page and restores its keyboard invoker', async ({ page }) => {
  await page.goto('/?component=drawer');
  const trigger = page.getByRole('button', { name: '施設案内', exact: true });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const drawer = page.getByRole('dialog', { name: '施設案内' });
  const close = drawer.getByRole('button', { name: '閉じる' });
  await expect(drawer).toBeVisible();
  expect(await drawer.evaluate((element) => element.matches(':modal'))).toBe(true);
  await expect(drawer).toHaveCSS('width', '288px');
  await expect(drawer.locator(':scope > div:last-child')).toHaveCSS('scrollbar-gutter', 'stable');
  expect(await drawer.evaluate((element) => element.getBoundingClientRect().right)).toBe(
    await page.evaluate(() => document.documentElement.clientWidth),
  );
  await expect(close).toBeFocused();
  await page.locator('footer a[href="/"]').focus();
  await expect(close).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(drawer.getByRole('link', { name: '開館時間' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(trigger).toBeFocused();
  await page.keyboard.press('Space');
  await close.click();
  await expect(trigger).toBeFocused();
});

test('Escape unwinds nested modal layers one invoker at a time', async ({ page }) => {
  await page.goto('/?component=drawer');
  const trigger = page.getByRole('button', { name: '施設案内' });
  await trigger.click();
  const drawer = page.getByRole('dialog', { name: '施設案内' });
  const detailsTrigger = drawer.getByRole('button', { name: '利用案内を見る' });
  await detailsTrigger.click();
  const details = page.getByRole('dialog', { name: '利用案内' });
  await expect(details.getByRole('heading')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog:modal')).toHaveCount(1);
  await expect(detailsTrigger).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog:modal')).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test('a non-dismissing modal action does not replace the close button', async ({ page }) => {
  await page.goto('/?component=drawer');
  await page.getByRole('button', { name: '施設案内' }).click();
  const opener = page.getByRole('button', { name: '利用案内を見る' });
  await opener.click();
  const details = page.getByRole('dialog', { name: '利用案内' });
  await details.getByRole('button', { name: '受付時間' }).click();
  await expect(details.getByText('受付は午後5時までです。')).toBeVisible();
  const close = details.getByRole('button', { name: '閉じる' });
  await expect(close).toBeVisible();
  await close.click();
  await expect(details).toBeHidden();
  await expect(opener).toBeFocused();
});
