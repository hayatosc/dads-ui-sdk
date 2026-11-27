import { expect, test } from '@playwright/test';

test('Vue carousel catalogue route has room for wide navigation on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/vue/?component=carousel');
  const carousel = page.getByRole('region', { name: '海辺の風景' });
  const tabs = carousel.getByRole('tablist', { name: 'スライド選択' });
  await expect(tabs).toBeVisible();
  await expect(tabs.getByRole('tab')).toHaveCount(3);
  await expect(carousel.getByRole('tabpanel', { name: 'スライド1' })).toBeVisible();
  await expect(carousel.getByRole('button', { name: '次のスライド', exact: true })).toBeVisible();
  await expect(carousel.getByRole('button', { name: '前のスライド', exact: true })).toHaveCount(0);
});

test('Vue carousel catalogue route shows paging without horizontal overflow on a phone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/vue/?component=carousel');
  const carousel = page.getByRole('region', { name: '海辺の風景' });
  await expect(carousel.getByRole('button', { name: '前のスライド', exact: true })).toBeVisible();
  await expect(carousel.getByRole('button', { name: '次のスライド', exact: true })).toBeVisible();
  await expect(carousel.getByRole('tablist')).toHaveCount(0);
  expect(await carousel.evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(
    await carousel.evaluate((element) => element.clientWidth),
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
