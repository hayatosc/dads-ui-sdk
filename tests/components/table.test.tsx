import { afterEach, expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import TableExample from '../../apps/docs/src/examples/react/table';
import { Table } from '@dads-ui/react/table';

afterEach(async () => {
  await page.viewport(1280, 900);
});

function focusElement(element: Element) {
  if (!(element instanceof HTMLElement)) throw new Error('Expected HTMLElement');
  element.focus();
}

function nativeCheckbox(element: Element) {
  if (!(element instanceof HTMLInputElement)) throw new Error('Expected HTMLInputElement');
  return element;
}

test('names the table from the caption and associates headers with both axes and totals', async () => {
  const screen = await render(<TableExample />);
  const table = screen.getByRole('table', { name: /表1\s+相談窓口の受付件数/ });
  expect(
    table
      .getByRole('columnheader')
      .elements()
      .map((cell) => cell.textContent),
  ).toEqual(['受付窓口', '午前', '午後', '合計']);
  const header = table.getByRole('columnheader', { name: '受付窓口' });
  await expect.element(header).toHaveAttribute('scope', 'col');
  await expect
    .element(header)
    .toHaveStyle({ backgroundColor: 'rgb(230, 230, 230)', borderBottom: '1px solid rgb(0, 0, 0)' });
  const row = table.getByRole('row', { name: /^市民センター / });
  await expect.element(row.getByRole('rowheader')).toHaveAttribute('scope', 'row');
  await expect
    .element(row.getByRole('cell', { name: '27件' }))
    .toHaveStyle({ padding: '20px 16px' });
  const total = table.getByRole('rowheader', { name: '全窓口' });
  await expect.element(total).toHaveAttribute('scope', 'row');
  const footer = total.element().closest('tfoot');
  expect(footer).not.toBeNull();
  const count = table.getByRole('cell', { name: '44件' });
  await expect.element(count).toBeVisible();
  expect(footer).toContainElement(count.element());
});

test('scrolls the labelled region with the keyboard without scrolling the page horizontally', async () => {
  await page.viewport(375, 740);
  const screen = await render(<TableExample />);
  const region = screen.getByRole('region', { name: /相談窓口の受付件数/ });
  const viewport = region.element();
  const scroll = viewport.parentElement;
  if (!scroll) throw new Error('Expected scroll wrapper');
  await expect.poll(() => scroll.hasAttribute('data-overflow-x')).toBe(true);
  expect(scroll.hasAttribute('data-at-x-start')).toBe(true);
  await expect.poll(() => getComputedStyle(scroll, '::after').width).toBe('24px');
  const lastColumn = region.getByRole('columnheader', { name: '合計' });
  await expect.element(lastColumn).not.toBeInViewport();
  focusElement(viewport);
  await expect.element(region).toHaveStyle({ outlineWidth: '4px' });
  await userEvent.keyboard('{ArrowRight}');
  await expect.poll(() => viewport.scrollLeft).toBeGreaterThan(0);
  await expect.poll(() => scroll.hasAttribute('data-at-x-start')).toBe(false);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
});

test('horizontal wheel reaches the last column on a narrow page', async () => {
  await page.viewport(375, 740);
  const screen = await render(<TableExample />);
  const region = screen.getByRole('region', { name: /相談窓口の受付件数/ });
  const viewport = region.element();
  const scroll = viewport.parentElement;
  if (!scroll) throw new Error('Expected scroll wrapper');
  const lastColumn = region.getByRole('columnheader', { name: '合計' });
  await expect.poll(() => scroll.hasAttribute('data-at-x-start')).toBe(true);
  await expect.element(lastColumn).not.toBeInViewport();
  await region.wheel({ delta: { x: viewport.scrollWidth } });
  await expect.element(lastColumn).toBeInViewport({ ratio: 0.99 });
  await expect.poll(() => scroll.hasAttribute('data-at-x-end')).toBe(true);
});

test('a checked selection highlights only its row', async () => {
  const screen = await render(<TableExample />);
  const table = screen.getByRole('table', { name: /確認する受付窓口/ });
  const checkbox = table.getByRole('checkbox', { name: '市民センター' });
  const row = table.getByRole('row', { name: /市民センター/ });
  const other = table.getByRole('row', { name: /地域会館/ });
  const selectionCell = checkbox.element().closest('td');
  if (!selectionCell) throw new Error('Expected selection cell');
  expect(getComputedStyle(selectionCell).width).toBe('40px');
  expect(getComputedStyle(selectionCell).padding).toBe('0px');
  const rowHeader = row.getByRole('rowheader');
  const otherHeader = other.getByRole('rowheader');
  await expect.element(rowHeader).toHaveStyle({ backgroundColor: 'rgb(230, 230, 230)' });
  const tableEl = table.element();
  if (!(tableEl instanceof HTMLElement)) throw new Error('Expected HTML table');
  tableEl.style.setProperty('--color-neutral-white', '#e5e5e5');
  focusElement(checkbox.element());
  await userEvent.keyboard(' ');
  await expect.element(checkbox).toBeChecked();
  for (const cell of row.element().querySelectorAll('td, th')) {
    const styles = getComputedStyle(cell);
    expect(styles.backgroundColor).toBe('rgb(217, 230, 255)');
    expect(styles.backgroundImage).toMatch(/linear-gradient\(rgb\(255, 255, 255\)/);
    expect(styles.backgroundSize).toBe('100% 1px, 1px 100%, auto');
  }
  await expect
    .element(row.getByRole('cell', { name: '27件' }))
    .toHaveStyle({ borderBottomColor: 'rgb(127, 127, 127)' });
  await expect.element(otherHeader).toHaveStyle({ backgroundColor: 'rgb(230, 230, 230)' });
  await rowHeader.hover();
  await expect.element(rowHeader).toHaveStyle({ backgroundColor: 'rgb(217, 230, 255)' });
  focusElement(checkbox.element());
  await userEvent.keyboard(' ');
  await expect.element(checkbox).not.toBeChecked();
  await expect
    .element(rowHeader)
    .toHaveStyle({ backgroundColor: 'rgb(230, 230, 230)', backgroundImage: 'none' });
});

test('mixed selection, sortable headers and column actions work by keyboard', async () => {
  await page.viewport(320, 900);
  const screen = await render(<TableExample />);
  const table = screen.getByRole('table', { name: /確認する受付窓口/ });
  const all = table.getByRole('checkbox', { name: 'すべての行を選択' });
  const center = table.getByRole('checkbox', { name: '市民センター' });
  const hall = table.getByRole('checkbox', { name: '地域会館' });
  await expect.element(all).not.toBeChecked();
  focusElement(center.element());
  await userEvent.keyboard(' ');
  expect(nativeCheckbox(all.element()).indeterminate).toBe(true);
  focusElement(all.element());
  await userEvent.keyboard(' ');
  await expect.element(all).toBeChecked();
  await expect.element(center).toBeChecked();
  await expect.element(hall).toBeChecked();
  await userEvent.keyboard(' ');
  await expect.element(center).not.toBeChecked();
  await expect.element(hall).not.toBeChecked();
  focusElement(hall.element());
  await userEvent.keyboard(' ');

  const morning = table.getByRole('button', { name: '午前', exact: true });
  const total = table.getByRole('button', { name: '合計', exact: true });
  const morningHeader = morning.element().closest('th');
  const totalHeader = total.element().closest('th');
  if (!morningHeader || !totalHeader) throw new Error('Expected header cells');
  const readRowHeaderNames = () =>
    table
      .getByRole('rowheader')
      .elements()
      .map((el) => el.textContent);
  const initialOrder = ['市民センター', '地域会館'];
  expect(table.element().querySelectorAll('[aria-sort]')).toHaveLength(0);
  expect(readRowHeaderNames()).toEqual(initialOrder);
  expect(getComputedStyle(morningHeader).paddingTop).toBe('20px');
  const label = morning.element().parentElement;
  const icon = morning.element().querySelector('svg');
  const container = table.element().closest('[data-size]');
  if (!(label instanceof HTMLElement) || !icon || !(container instanceof HTMLElement)) {
    throw new Error('Expected sort header parts');
  }
  expect(getComputedStyle(label).paddingBlockStart).toBe('8px');
  expect(getComputedStyle(icon).marginTop).toBe('2px');
  container.setAttribute('data-size', 'dense');
  expect(getComputedStyle(label).paddingBlockStart).toBe('11px');
  expect(getComputedStyle(icon).marginTop).toBe('-2px');
  const consumerStyles = document.createElement('style');
  consumerStyles.textContent =
    '@layer utilities { .consumer-table-sort { padding-block: 1px; margin-top: 1px; } }';
  document.head.append(consumerStyles);
  try {
    container.style.setProperty('--dads-space', '0.5rem');
    label.classList.add('consumer-table-sort');
    icon.classList.add('consumer-table-sort');
    expect(getComputedStyle(label).paddingBlockStart).toBe('11px');
    expect(getComputedStyle(icon).marginTop).toBe('-4px');
  } finally {
    consumerStyles.remove();
    label.classList.remove('consumer-table-sort');
    icon.classList.remove('consumer-table-sort');
    container.style.removeProperty('--dads-space');
    container.setAttribute('data-size', 'normal');
  }
  await expect.element(morning).toHaveStyle({ textDecorationLine: 'underline' });
  focusElement(morning.element());
  await userEvent.keyboard('{Enter}');
  await expect.element(morning).toHaveFocus();
  expect(morningHeader.getAttribute('aria-sort')).toBe('ascending');
  expect(readRowHeaderNames()).toEqual([...initialOrder].reverse());
  await expect.element(screen.getByRole('status')).toHaveTextContent('午前を昇順で表示');
  await userEvent.keyboard(' ');
  expect(morningHeader.getAttribute('aria-sort')).toBe('descending');
  expect(readRowHeaderNames()).toEqual(initialOrder);
  focusElement(total.element());
  await userEvent.keyboard('{Enter}');
  expect(table.element().querySelectorAll('[aria-sort]')).toHaveLength(1);
  expect(totalHeader.getAttribute('aria-sort')).toBe('ascending');
  await expect.element(total).toHaveFocus();
  await expect.element(hall).toBeChecked();
  expect(nativeCheckbox(all.element()).indeterminate).toBe(true);

  await userEvent.tab();
  const opener = table.getByRole('button', { name: '合計列のメニュー' });
  await expect.element(opener).toHaveFocus();
  await expect.element(opener).toHaveStyle({ width: '44px' });
  await userEvent.keyboard('{Enter}');
  const menu = screen.getByRole('menu', { name: '合計列のメニュー' });
  const reset = menu.getByRole('menuitem', { name: '元の表示順に戻す' });
  await expect.element(reset).toHaveFocus();
  await expect.element(reset).toBeInViewport({ ratio: 0.99 });
  await userEvent.keyboard('{Escape}');
  await expect.element(menu).not.toBeInTheDocument();
  await expect.element(opener).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect.element(reset).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect.element(menu).not.toBeInTheDocument();
  await expect.element(opener).toHaveFocus();
  expect(table.element().querySelectorAll('[aria-sort]')).toHaveLength(0);
  expect(readRowHeaderNames()).toEqual(initialOrder);
  await expect.element(hall).toBeChecked();
  await expect.poll(() => document.documentElement.scrollWidth).toBe(320);
});

test('Tab goes directly to a link when the scrollable table fits, as in Vue', async () => {
  await page.viewport(1280, 900);
  const screen = await render(
    <Table scrollable caption="Requests">
      <tbody>
        <tr>
          <td>
            <a href="#request">Request</a>
          </td>
        </tr>
      </tbody>
    </Table>,
  );
  const region = screen.getByRole('region', { name: 'Requests' }).element();
  await expect.poll(() => region.scrollWidth).toBe(region.clientWidth);
  await userEvent.tab();
  await expect.element(screen.getByRole('link', { name: 'Request' })).toHaveFocus();
});

test('a false caption leaves the table without an empty caption', async () => {
  const titled = false as boolean;
  const screen = await render(
    <Table caption={titled && '一覧'}>
      <tbody>
        <tr>
          <td>行</td>
        </tr>
      </tbody>
    </Table>,
  );
  const table = screen.getByRole('table');
  await expect.element(table).toBeVisible();
  expect(table.element().hasAttribute('aria-labelledby')).toBe(false);
  expect(screen.container.querySelector('figure, figcaption')).toBeNull();
});
