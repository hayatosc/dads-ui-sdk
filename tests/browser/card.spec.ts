import { expect, test } from '@playwright/test';

test('offers separate primary and footer destinations in DOM and keyboard order', async ({
  page,
}) => {
  await page.goto('/?component=card');
  const main = page.getByRole('main');
  const card = main.getByRole('article', { name: '里山の観察会' });
  const primary = card.getByRole('link', { name: '里山の観察会', exact: true });
  const footer = card.locator('footer').getByRole('link', { name: '集合場所を確認する' });
  await expect(card).toHaveCSS('border-radius', '16px');
  await expect(card).toHaveCSS('border', '1px solid rgb(148, 148, 148)');
  await expect(primary.getByRole('heading', { level: 2 })).toHaveCSS('font-size', '20px');
  await expect(primary.locator('img')).toHaveAttribute('alt', '');
  await expect(card.getByText('案内人と一緒に春の草花を探します。', { exact: true })).toBeVisible();
  await expect(card.locator('a[href="#walk-details"]')).toHaveCount(1);
  await page.keyboard.press('Tab');
  await expect(primary).toBeFocused();
  await expect(primary).toHaveCSS('outline-width', '4px');
  await page.keyboard.press('Tab');
  await expect(footer).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(main.locator('#meeting-point')).toBeFocused();
  await primary.focus();
  await page.keyboard.press('Enter');
  await expect(main.locator('#walk-details')).toBeFocused();
});
