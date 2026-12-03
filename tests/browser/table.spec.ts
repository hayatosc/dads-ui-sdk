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
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    .toBe(true);
});

for (const [framework, route] of [
  ['React', '/'],
  ['Vue', '/vue/'],
]) {
  test(`${framework}: horizontal wheel reaches the last column on a narrow page`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 740 });
    await page.goto(`${route}?component=table`);
    const region = page.getByRole('region', { name: /相談窓口の受付件数/ });
    const scroll = region.locator('..');
    const lastColumn = region.getByRole('columnheader', { name: '合計' });
    await expect(scroll).toHaveAttribute('data-at-x-start', '');
    await expect(lastColumn).not.toBeInViewport();
    await region.hover();
    await page.mouse.wheel(await region.evaluate((el) => el.scrollWidth), 0);
    await expect(lastColumn).toBeInViewport({ ratio: 0.99 });
    await expect(scroll).toHaveAttribute('data-at-x-end', '');
  });

  test(`${framework}: a checked selection highlights only its row`, async ({ page }) => {
    await page.goto(`${route}?component=table`);
    const table = page.getByRole('table', { name: /確認する受付窓口/ });
    const checkbox = table.getByRole('checkbox', { name: '市民センター' });
    const row = table.getByRole('row').filter({
      has: page.getByRole('checkbox', { name: '市民センター' }),
    });
    const other = table.getByRole('row').filter({
      has: page.getByRole('checkbox', { name: '地域会館' }),
    });
    const selectionCell = checkbox.locator('xpath=ancestor::td');
    await expect(selectionCell).toHaveCSS('width', '40px');
    await expect(selectionCell).toHaveCSS('padding', '0px');
    const rowHeader = row.getByRole('rowheader');
    const otherHeader = other.getByRole('rowheader');
    await expect(rowHeader).toHaveCSS('background-color', 'rgb(230, 230, 230)');
    await table.evaluate((element) => {
      element.style.setProperty('--color-neutral-white', '#e5e5e5');
    });
    await checkbox.press('Space');
    await expect(checkbox).toBeChecked();
    for (const cell of await row.locator('td, th').all()) {
      await expect(cell).toHaveCSS('background-color', 'rgb(217, 230, 255)');
      await expect(cell).toHaveCSS('background-image', /linear-gradient\(rgb\(255, 255, 255\)/);
      await expect(cell).toHaveCSS('background-size', '100% 1px, 1px 100%, auto');
    }
    await expect(row.getByRole('cell', { name: '27件' })).toHaveCSS(
      'border-bottom-color',
      'rgb(127, 127, 127)',
    );
    await expect(otherHeader).toHaveCSS('background-color', 'rgb(230, 230, 230)');
    await rowHeader.hover();
    await expect(rowHeader).toHaveCSS('background-color', 'rgb(217, 230, 255)');
    await checkbox.press('Space');
    await expect(checkbox).not.toBeChecked();
    await expect(rowHeader).toHaveCSS('background-color', 'rgb(230, 230, 230)');
    await expect(rowHeader).toHaveCSS('background-image', 'none');
  });

  test(`${framework}: mixed selection, sortable headers and column actions work by keyboard`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto(`${route}?component=table`);
    const table = page.getByRole('table', { name: /確認する受付窓口/ });
    const all = table.getByRole('checkbox', { name: 'すべての行を選択' });
    const center = table.getByRole('checkbox', { name: '市民センター' });
    const hall = table.getByRole('checkbox', { name: '地域会館' });
    await expect(all).not.toBeChecked();
    await center.press('Space');
    await expect(all).toBeChecked({ indeterminate: true });
    await all.press('Space');
    await expect(all).toBeChecked();
    await expect(center).toBeChecked();
    await expect(hall).toBeChecked();
    await all.press('Space');
    await expect(center).not.toBeChecked();
    await expect(hall).not.toBeChecked();
    await hall.press('Space');

    const morning = table.getByRole('button', { name: '午前', exact: true });
    const total = table.getByRole('button', { name: '合計', exact: true });
    const morningHeader = morning.locator('xpath=ancestor::th');
    const totalHeader = total.locator('xpath=ancestor::th');
    const names = table.getByRole('rowheader');
    const initialOrder = ['市民センター', '地域会館'];
    await expect(table.locator('[aria-sort]')).toHaveCount(0);
    await expect(names).toHaveText(initialOrder);
    await expect(morningHeader).toHaveCSS('padding-top', '20px');
    const label = morning.locator('..');
    const icon = morning.locator('svg');
    const container = table.locator('xpath=ancestor::*[@data-size][1]');
    await expect(label).toHaveCSS('padding-block-start', '8px');
    await expect(icon).toHaveCSS('margin-top', '2px');
    await container.evaluate((element) => element.setAttribute('data-size', 'dense'));
    await expect(label).toHaveCSS('padding-block-start', '11px');
    await expect(icon).toHaveCSS('margin-top', '-2px');
    const consumerStyles = await page.addStyleTag({
      content: '@layer utilities { .consumer-table-sort { padding-block: 1px; margin-top: 1px; } }',
    });
    await container.evaluate((element) => element.style.setProperty('--dads-space', '0.5rem'));
    await label.evaluate((element) => element.classList.add('consumer-table-sort'));
    await icon.evaluate((element) => element.classList.add('consumer-table-sort'));
    await expect(label).toHaveCSS('padding-block-start', '11px');
    await expect(icon).toHaveCSS('margin-top', '-4px');
    await consumerStyles.evaluate((element) => element.parentNode?.removeChild(element));
    await container.evaluate((element) => {
      element.style.removeProperty('--dads-space');
      element.setAttribute('data-size', 'normal');
    });
    await expect(morning).toHaveCSS('text-decoration-line', 'underline');
    await morning.press('Enter');
    await expect(morning).toBeFocused();
    await expect(morningHeader).toHaveAttribute('aria-sort', 'ascending');
    await expect(names).toHaveText([...initialOrder].reverse());
    await expect(page.getByRole('status')).toHaveText('午前を昇順で表示');
    await morning.press('Space');
    await expect(morningHeader).toHaveAttribute('aria-sort', 'descending');
    await expect(names).toHaveText(initialOrder);
    await total.press('Enter');
    await expect(table.locator('[aria-sort]')).toHaveCount(1);
    await expect(totalHeader).toHaveAttribute('aria-sort', 'ascending');
    await expect(total).toBeFocused();
    await expect(hall).toBeChecked();
    await expect(all).toBeChecked({ indeterminate: true });

    await page.keyboard.press('Tab');
    const opener = table.getByRole('button', { name: '合計列のメニュー' });
    await expect(opener).toBeFocused();
    await expect(opener).toHaveCSS('width', '44px');
    await page.keyboard.press('Enter');
    const menu = page.getByRole('menu', { name: '合計列のメニュー' });
    const reset = menu.getByRole('menuitem', { name: '元の表示順に戻す' });
    await expect(reset).toBeFocused();
    await expect(reset).toBeInViewport({ ratio: 0.99 });
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(opener).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(reset).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(menu).toBeHidden();
    await expect(opener).toBeFocused();
    await expect(table.locator('[aria-sort]')).toHaveCount(0);
    await expect(names).toHaveText(initialOrder);
    await expect(hall).toBeChecked();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}
