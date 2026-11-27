import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 375, height: 667 } });

test('drill-down moves focus into the new level and back to its exact opener', async ({ page }) => {
  await page.goto('/?component=mobile-menu');
  const trigger = page.getByRole('button', { name: '手続きメニュー' });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const drawer = page.getByRole('dialog', { name: '手続きメニュー' });
  const branch = drawer.getByRole('button', { name: '窓口サービス' });
  await page.keyboard.press('Tab');
  await expect(branch).toBeFocused();
  await expect(branch).toHaveCSS('min-height', '44px');
  await page.keyboard.press('Space');
  const back = drawer.getByRole('button', { name: '戻る' });
  await expect(back).toBeFocused();
  await expect(drawer.getByRole('heading', { name: '窓口サービス' })).toBeVisible();
  await expect(drawer.getByRole('link', { name: '交通アクセス' })).toBeHidden();
  await page.keyboard.press('Enter');
  await expect(branch).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  const link = drawer.getByRole('link', { name: '証明書の発行' });
  await expect(link).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#certificates$/);
  await expect(drawer).toBeHidden();
});

test('inline expansion leaves sibling links in place and Escape restores focus', async ({
  page,
}) => {
  await page.goto('/?component=mobile-menu');
  const trigger = page.getByRole('button', { name: '案内メニュー' });
  await trigger.click();
  const drawer = page.getByRole('dialog', { name: '案内メニュー' });
  expect(await drawer.evaluate((element) => element.getBoundingClientRect().left)).toBe(0);
  const branch = drawer.getByRole('button', { name: '窓口サービス' });
  await branch.focus();
  await page.keyboard.press('Enter');
  await expect(branch).toHaveAttribute('aria-expanded', 'true');
  await expect(drawer.getByRole('link', { name: '交通アクセス' })).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(drawer.getByRole('link', { name: '証明書の発行' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Space');
  await expect(drawer.getByRole('link', { name: '証明書の発行' })).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});

test('refreshing item data keeps focus on the same link in the active section', async ({
  page,
}) => {
  await page.goto('/?component=mobile-menu');
  await page.getByRole('button', { name: '手続きメニュー' }).click();
  const drawer = page.getByRole('dialog');
  const branch = drawer.getByRole('button', { name: '窓口サービス' });
  await branch.click();
  const back = drawer.getByRole('button', { name: '戻る' });
  await expect(back).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  const link = drawer.getByRole('link', { name: '引越しの届出' });
  await expect(link).toBeFocused();
  // Update the current destination in the hidden root level, not this section.
  await page.evaluate(() => {
    history.replaceState(null, '', '#access');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
  await expect(drawer.locator('a[href="#access"]')).toHaveAttribute('aria-current', 'page');
  await expect(link).toBeFocused();
  await back.click();
  await expect(branch).toBeFocused();
});
