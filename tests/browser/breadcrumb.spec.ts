import { expect, test } from '@playwright/test';

test('breadcrumb names the hierarchy and links back to an ancestor', async ({ page }) => {
  await page.goto('/?component=breadcrumb');
  const trail = page.getByRole('navigation', { name: '現在位置' });
  await expect(trail.getByRole('listitem')).toHaveCount(3);
  await expect(page.locator('main').getByRole('navigation', { name: '現在位置' })).toHaveCount(0);
  await expect(
    trail.locator('xpath=following::main[1]').getByRole('heading', { level: 1 }),
  ).toBeVisible();
  await expect(trail.locator('[aria-current="page"]')).toHaveText('転居の届出');
  await expect(trail.getByRole('link')).toHaveText(['案内トップ', '手続き一覧']);
  const home = trail.getByRole('link', { name: '案内トップ' });
  const forms = trail.getByRole('link', { name: '手続き一覧' });
  await expect(forms).toHaveCSS('text-underline-offset', '3px');
  await page.keyboard.press('Tab');
  await expect(home).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(forms).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: '手続き一覧' })).toBeVisible();
  await expect(trail.locator('[aria-current="page"]')).toHaveText('手続き一覧');
  await home.press('Enter');
  await expect(page).toHaveURL('/?component=breadcrumb&section=home');
  await expect(trail.locator('[aria-current="page"]')).toHaveText('案内トップ');
});

test('Vue breadcrumb marks the ancestor as current after following its link', async ({ page }) => {
  await page.goto('/vue/?component=breadcrumb');
  const trail = page.getByRole('navigation', { name: '現在位置', exact: true });
  const current = trail.locator('[aria-current="page"]');
  await expect(current).toHaveText('転居の届出');
  await expect(page.locator('main').getByRole('navigation', { name: '現在位置' })).toHaveCount(0);
  await expect(
    trail.locator('xpath=following::main[1]').getByRole('heading', { level: 1 }),
  ).toBeVisible();
  await trail.getByRole('link', { name: '手続き一覧', exact: true }).press('Enter');
  await expect(page).toHaveURL('/vue/?component=breadcrumb&section=forms');
  await expect(current).toHaveCount(1);
  await expect(current).toHaveText('手続き一覧');
});
