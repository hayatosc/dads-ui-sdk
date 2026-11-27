import { expect, test } from '@playwright/test';

test('wide carousel uses numbered tabs, a preview button and a cyclic expanded list', async ({
  page,
}) => {
  await page.goto('/?component=carousel');
  const carousel = page.getByRole('region', { name: '海辺の風景' });
  const tab = (i: number) => carousel.getByRole('tab', { name: `スライド${i}`, exact: true });
  await expect(carousel.getByRole('heading', { level: 2 })).toHaveText('海辺の風景');
  await expect(tab(1)).toHaveAttribute('aria-selected', 'true');
  await expect(tab(1)).toHaveCSS('border-radius', '50%');
  await expect(tab(1)).toHaveCSS('width', '32px');
  await expect(
    carousel.getByRole('tabpanel', { name: 'スライド1' }).getByRole('img'),
  ).toHaveAccessibleName('港に浮かぶヨット');
  await carousel.getByRole('button', { name: '次のスライド', exact: true }).click();
  await expect(tab(2)).toHaveAttribute('aria-selected', 'true');
  await tab(2).focus();
  await tab(2).press('ArrowRight');
  await expect(tab(3)).toBeFocused();
  await expect(
    carousel.getByRole('tabpanel', { name: 'スライド3' }).getByRole('img'),
  ).toHaveAccessibleName('水平線に並ぶ緑の島');
  await tab(3).press('ArrowRight');
  await expect(tab(1)).toBeFocused();
  await tab(2).click();
  const all = carousel.locator('summary').filter({ hasText: 'すべてのスライド' });
  await all.press('Enter');
  await expect(carousel.getByRole('tablist')).toHaveCount(0);
  await expect(carousel.getByRole('button', { name: '次のスライド', exact: true })).toHaveCount(0);
  const others = carousel.getByRole('listitem');
  await expect(others).toHaveCount(2);
  await expect(others.nth(0).getByRole('img')).toHaveAccessibleName('水平線に並ぶ緑の島');
  await expect(others.nth(1).getByRole('img')).toHaveAccessibleName('港に浮かぶヨット');
  await all.press('Space');
  await expect(tab(2)).toHaveAttribute('aria-selected', 'true');
});

test('all four numbering keys synchronize focus, selection and the visible slide across both ends', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto('/?component=carousel');
  const carousel = page.getByRole('region', { name: '海辺の風景' });
  const alts = ['港に浮かぶヨット', '川に架かる赤い橋', '水平線に並ぶ緑の島'] as const;
  const tabs = carousel.getByRole('tab');
  await tabs.first().focus();
  for (const [key, index] of [
    ['ArrowDown', 1],
    ['ArrowUp', 0],
    ['ArrowUp', 2],
    ['ArrowDown', 0],
    ['ArrowLeft', 2],
    ['ArrowRight', 0],
    ['ArrowRight', 1],
    ['ArrowLeft', 0],
  ] as const) {
    await page.keyboard.press(key);
    await expect(tabs.nth(index)).toBeFocused();
    await expect(tabs.nth(index)).toHaveAttribute('aria-selected', 'true');
    await expect(carousel.getByRole('tab', { selected: true })).toHaveCount(1);
    const panel = carousel.getByRole('tabpanel');
    await expect(panel).toHaveCount(1);
    await expect(panel).toHaveAccessibleName(`スライド${index + 1}`);
    await expect(panel.getByRole('img')).toHaveAccessibleName(alts[index]);
  }
  const disclosure = carousel.locator('summary');
  await disclosure.press('ArrowDown');
  await expect(disclosure).toBeFocused();
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
});

test('container width switches the controls without losing the current slide', async ({ page }) => {
  await page.goto('/?component=carousel');
  const carousel = page.getByRole('region', { name: '海辺の風景' });
  await carousel.getByRole('tab', { name: 'スライド3' }).click();
  await page.setViewportSize({ width: 600, height: 700 });
  await expect(carousel.getByRole('tablist')).toHaveCount(0);
  await expect(carousel.getByText('3 / 3')).toBeVisible();
  await carousel.getByRole('button', { name: '次のスライド', exact: true }).click();
  await expect(carousel.locator('[aria-live="polite"]').getByRole('img')).toHaveAccessibleName(
    '港に浮かぶヨット',
  );
  await expect(carousel.getByText('1 / 3')).toBeVisible();
  await carousel.getByRole('button', { name: '前のスライド', exact: true }).click();
  await expect(carousel.getByText('3 / 3')).toBeVisible();
});

test('one key visual remains a plain image link without slide controls', async ({ page }) => {
  await page.goto('/?component=carousel');
  const cover = page.getByRole('region', { name: '海辺の案内' });
  const link = cover.getByRole('link', { name: '波と灯台のイラスト：海辺の風景を見る' });
  await expect(cover.getByRole('button')).toHaveCount(0);
  await expect(cover.locator('details')).toHaveCount(0);
  await expect(cover.getByRole('tablist')).toHaveCount(0);
  await link.press('Enter');
  await expect(page).toHaveURL(/#seaside-views$/);
  await expect(page.locator('#seaside-views')).toBeInViewport();
});
