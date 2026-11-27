import { expect, test } from '@playwright/test';

test('scrolls the labelled region with the keyboard without scrolling the page horizontally', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto('/?component=table');
  const region = page.getByRole('main').getByRole('region', { name: /相談窓口の受付件数/ });
  const scroll = region.locator('..');
  await expect(scroll).toHaveAttribute('data-overflow-x', '');
  await expect(scroll).toHaveAttribute('data-at-x-start', '');
  await expect
    .poll(() => scroll.evaluate((el) => getComputedStyle(el, '::after').width))
    .toBe('24px');
  const lastColumn = region.getByRole('columnheader', { name: '合計' });
  await expect(lastColumn).not.toBeInViewport();
  await region.focus();
  await expect(region).toHaveCSS('outline-width', '4px');
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  await expect(scroll).not.toHaveAttribute('data-at-x-start', '');
  await region.hover();
  await page.mouse.wheel(await region.evaluate((el) => el.scrollWidth), 0);
  await expect(lastColumn).toBeInViewport({ ratio: 0.99 });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    .toBe(true);
});
