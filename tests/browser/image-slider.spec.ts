import { expect, test } from '@playwright/test';

test('titled image slider wraps, exposes image descriptions and expands in reading order', async ({
  page,
}) => {
  await page.goto('/?component=image-slider');
  const gallery = page.getByRole('region', { name: '花壇の記録' });
  await expect(gallery.getByRole('heading', { level: 2 })).toHaveText('花壇の記録');
  const previous = gallery.getByRole('button', { name: '前のスライド', exact: true });
  const next = gallery.getByRole('button', { name: '次のスライド', exact: true });
  const current = gallery.locator('[aria-live="polite"][aria-atomic="true"]').getByRole('img');
  await expect(current).toHaveAccessibleName('公園の花壇に咲く桃色の花');
  await expect(current).toHaveAttribute('draggable', 'false');
  await expect(gallery.getByRole('tablist')).toHaveCount(0);
  await expect(previous).toHaveCSS('width', '24px');
  await previous.press('Enter');
  await expect(current).toHaveAccessibleName('公園の花壇に咲く青色の花');
  await expect(gallery.getByText('3 / 3')).toBeVisible();
  await next.press('Space');
  await expect(gallery.getByText('1 / 3')).toBeVisible();
  await next.click();
  const all = gallery.locator('summary').filter({ hasText: 'すべてのスライド' });
  await all.click();
  await expect(next).toBeHidden();
  await expect(previous).toBeHidden();
  await expect(current).toHaveAccessibleName('公園の花壇に咲く黄色の花');
  await expect(gallery.getByRole('list').getByRole('img')).toHaveCount(2);
  await expect(gallery.getByRole('listitem').nth(0).getByRole('img')).toHaveAccessibleName(
    '公園の花壇に咲く青色の花',
  );
  await expect(gallery.getByRole('listitem').nth(1).getByRole('img')).toHaveAccessibleName(
    '公園の花壇に咲く桃色の花',
  );
  await all.press('Space');
  await expect(gallery.getByText('2 / 3')).toBeVisible();
  await expect(gallery.getByRole('img')).toHaveCount(1);
});

test('wide article slots retain the narrow controls and dragging does not advance', async ({
  page,
}) => {
  await page.goto('/?component=image-slider');
  const gallery = page.getByRole('region', { name: '花壇の記録' });
  await gallery.evaluate((element) => {
    element.style.width = '64rem';
  });
  await expect(gallery).toHaveCSS('width', '1024px');
  await expect(gallery.getByRole('button', { name: '前のスライド' })).toBeVisible();
  await expect(gallery.getByRole('tablist')).toHaveCount(0);
  const image = gallery.getByRole('img', { name: '公園の花壇に咲く桃色の花' });
  await image.dragTo(image, {
    sourcePosition: { x: 180, y: 60 },
    targetPosition: { x: 60, y: 60 },
  });
  await expect(gallery.getByText('1 / 3')).toBeVisible();
  await expect(image).toBeVisible();
});

for (const colors of [
  ['赤', '青'],
  ['赤', '青', '黄', '緑', '紫', '橙'],
]) {
  test(`both directions reach every labelled image at the ${colors.length}-image boundary`, async ({
    page,
  }) => {
    await page.goto('/?component=image-slider.fixture');
    const gallery = page.getByRole('region', { name: `${colors.length}色の見本` });
    const current = gallery.getByRole('img');
    const next = gallery.getByRole('button', { name: '次のスライド' });
    const previous = gallery.getByRole('button', { name: '前のスライド' });
    for (const color of colors) {
      await expect(current).toHaveAccessibleName(`色見本：${color}`);
      await next.click();
    }
    await expect(current).toHaveAccessibleName('色見本：赤');
    for (const color of colors.toReversed()) {
      await previous.click();
      await expect(current).toHaveAccessibleName(`色見本：${color}`);
    }
  });
}
