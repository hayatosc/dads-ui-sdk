import { expect, test } from '@playwright/test';

test('confirmation is genuinely modal, with non-destructive Escape and a working action', async ({
  page,
}) => {
  await page.goto('/?component=modal-dialog');
  const trigger = page.getByRole('button', { name: '下書きを消去', exact: true });
  const field = page.getByRole('textbox', { name: '下書き' });
  const root = page.locator('html');
  const closedOverflow = await root.evaluate((element) => getComputedStyle(element).overflow);
  await field.fill('更新したメモ');
  await trigger.focus();
  await page.keyboard.press('Space');
  const dialog = page.getByRole('dialog', { name: '下書きを消去しますか？' });
  const heading = dialog.getByRole('heading', { name: '下書きを消去しますか？' });
  await expect(heading).toBeFocused();
  expect(await dialog.evaluate((element) => element.matches(':modal'))).toBe(true);
  await expect(root).toHaveCSS('overflow', 'clip');
  await expect(page.locator('body')).toHaveCSS('scrollbar-gutter', 'stable');
  await expect(dialog.locator('.dads-modal-dialog__dialog')).toHaveCSS('border-radius', '8px');
  await expect(dialog.getByText('更新したメモ')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: '閉じる' })).toBeFocused();
  await page.keyboard.press('Tab');
  const cancel = dialog.getByRole('button', { name: 'キャンセル' });
  await expect(cancel).toBeFocused();
  await page.getByLabel('下書き', { exact: true }).focus();
  await expect(cancel).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(root).toHaveCSS('overflow', closedOverflow);
  await expect(field).toHaveValue('更新したメモ');
  await trigger.click();
  await dialog.getByRole('button', { name: '消去する' }).click();
  await expect(dialog).toBeHidden();
  await expect(field).toHaveValue('');
  await expect(trigger).toBeFocused();
});

test('a false conditional action still leaves a pointer-operated dismissal', async ({ page }) => {
  await page.goto('/?component=modal-dialog');
  await page.getByRole('textbox', { name: '下書き' }).fill('');
  const trigger = page.getByRole('button', { name: '下書きを消去', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('button', { name: '消去する' })).toHaveCount(0);
  const close = dialog.getByRole('button', { name: '閉じる' });
  await expect(close).toBeVisible();
  await close.click();
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});
