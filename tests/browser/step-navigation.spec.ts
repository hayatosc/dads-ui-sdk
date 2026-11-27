import { expect, test } from '@playwright/test';

test('step navigation describes progress without making future steps actionable', async ({
  page,
}) => {
  await page.goto('/?component=step-navigation');
  const steps = page.getByRole('navigation', { name: '来庁の準備' });
  await expect(steps.getByRole('listitem')).toHaveCount(3);
  await expect(steps).toContainText('全3ステップ中、現在は2ステップ目');
  const current = steps.locator('[aria-current="step"]');
  await expect(current).toContainText('窓口の確認');
  await expect(current.locator('.dads-step-navigation__number')).toHaveCSS('height', '44px');
  await expect(steps.getByRole('link')).toHaveCount(1);
  await page.keyboard.press('Tab');
  await expect(steps.getByRole('link', { name: /完了.*書類の準備/ })).toBeFocused();
  await page.keyboard.press('Enter');
  const first = page.getByRole('region', { name: '来庁の準備' });
  await expect(first.locator('[aria-current="step"]')).toContainText('書類の準備');
  await expect(first.getByRole('link')).toHaveCount(0);
  await page.getByRole('link', { name: '次へ：窓口の確認' }).click();
  await expect(current).toContainText('窓口の確認');
});

test('Vue step navigation restores progress from the step destination', async ({ page }) => {
  await page.goto('/vue/?component=step-navigation');
  const steps = page.getByRole('navigation', { name: '来庁の準備' });
  const current = steps.locator('li[aria-current="step"]');
  await expect(current).toContainText('窓口の確認');

  await steps.getByRole('link', { name: /完了.*書類の準備/ }).click();
  await expect(page).toHaveURL('/vue/?component=step-navigation&step=documents');
  const first = page.getByRole('region', { name: '来庁の準備' });
  await expect(first.locator('li[aria-current="step"]')).toContainText('書類の準備');
  await expect(first.getByRole('link')).toHaveCount(0);

  await page.getByRole('link', { name: '次へ：窓口の確認', exact: true }).click();
  await expect(page).toHaveURL('/vue/?component=step-navigation&step=office');
  await expect(current).toContainText('窓口の確認');
});
