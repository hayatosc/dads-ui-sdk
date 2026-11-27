import { expect, test } from '@playwright/test';

test('click enters the first item; Down followed by Enter invokes the second and restores the opener', async ({
  page,
}) => {
  await page.goto('/?component=menu-list-box');
  const trigger = page.getByRole('button', { name: '表示設定' });
  const menu = page.getByRole('menu', { name: '表示設定' });
  const items = menu.getByRole('menuitem');
  const sample = page.getByText('窓口で申請書をご提出ください。');
  await trigger.click();
  await expect(items.first()).toBeFocused();
  await expect(items.first()).toHaveAttribute('tabindex', '0');
  await page.keyboard.press('Enter');
  await expect(sample).toHaveCSS('font-size', '24px');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(items.first()).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(items.nth(1)).toBeFocused();
  await expect(items.nth(1)).toHaveAttribute('tabindex', '0');
  await expect(items.first()).toHaveAttribute('tabindex', '-1');
  await page.keyboard.press('Enter');
  await expect(sample).toHaveCSS('font-size', '16px');
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(items.first()).toBeFocused();
  await trigger.click();
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('the menu button supports roving focus, disabled actions, selection and native links', async ({
  page,
}) => {
  await page.goto('/?component=menu-list-box');
  const trigger = page.getByRole('button', { name: '表示設定' });
  await expect(trigger).toHaveCSS('min-height', '44px');
  await trigger.focus();
  await page.keyboard.press('ArrowUp');
  const menu = page.getByRole('menu', { name: '表示設定' });
  const link = menu.getByRole('menuitem', { name: '利用案内へ' });
  const enlarge = menu.getByRole('menuitem', { name: '文字を大きくする' });
  const restore = menu.getByRole('menuitem', { name: '標準に戻す' });
  await expect(link).toBeFocused();
  await expect(link).toHaveAttribute('href', '#reading-guide');
  await expect(menu).toHaveCSS('padding-top', '16px');
  await page.keyboard.press('Home');
  await expect(enlarge).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(restore).toBeFocused();
  await expect(restore).toBeDisabled();
  await page.keyboard.press('Enter');
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(enlarge).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(page.getByText('窓口で申請書をご提出ください。')).toHaveCSS('font-size', '24px');
  await page.keyboard.press('ArrowUp');
  await expect(link).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#reading-guide$/);
  await expect(menu).toBeHidden();
});
