import { expect, test } from '@playwright/test';

test('keeps a responsive linked image, its caption, and keyboard destination usable on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto('/?component=image');
  const main = page.getByRole('main');
  const figure = main.getByRole('figure').filter({ hasText: '公園南口と案内所の位置' });
  const caption = figure.locator('figcaption');
  await expect(caption).toHaveCSS('border-top-style', 'dashed');
  await expect(caption).toHaveCSS('padding-left', '24px');
  const link = figure.getByRole('link', { name: '公園南口からの道順を読む' });
  const img = link.getByRole('img', { name: /道の突き当たり/ });
  await expect
    .poll(() =>
      img.evaluate(
        (el) =>
          el instanceof HTMLImageElement &&
          el.complete &&
          el.naturalWidth === 420 &&
          el.getBoundingClientRect().right <= innerWidth,
      ),
    )
    .toBe(true);
  await link.focus();
  await expect(link).toHaveCSS('outline-width', '4px');
  await page.keyboard.press('Enter');
  await expect(main.locator('#park-directions')).toBeFocused();
});
