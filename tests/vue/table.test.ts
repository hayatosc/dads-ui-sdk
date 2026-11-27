import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import DadsTable from '@dads-ui/vue/table';
import TableExample from '../../vue/examples/table.vue';

const sampleRows = '<tbody><tr><th scope="row">Applications</th><td>8</td></tr></tbody>';

test('Table names the native table from its visible caption and keeps scoped headers and totals', async () => {
  const view = await render(TableExample);
  const name = /表1\s+相談窓口の受付件数/;
  const table = view.getByRole('table', { name });
  const region = view.getByRole('region', { name });
  const caption = view.getByText(name).element();
  expect(table.element().tagName).toBe('TABLE');
  expect(caption.tagName).toBe('FIGCAPTION');
  expect(region.element()).not.toContainElement(caption);
  await expect.element(table).toHaveAttribute('aria-labelledby', caption.id);
  await expect.element(region).toHaveAttribute('aria-labelledby', caption.id);
  const columns = table.getByRole('columnheader').elements();
  expect(columns.map((cell) => cell.textContent)).toEqual(['受付窓口', '午前', '午後', '合計']);
  expect(columns.map((cell) => cell.getAttribute('scope'))).toEqual(['col', 'col', 'col', 'col']);
  const row = table.getByRole('row', { name: /^市民センター / });
  await expect.element(row.getByRole('rowheader')).toHaveAttribute('scope', 'row');
  await expect
    .element(row.getByRole('cell', { name: '27件' }))
    .toHaveStyle({ padding: '20px 16px' });
  const total = table.getByRole('rowheader', { name: '全窓口' });
  await expect.element(total).toHaveAttribute('scope', 'row');
  expect(total.element().closest('tfoot')).toContainElement(
    table.getByRole('cell', { name: '44件' }).element(),
  );
});

test('Table keeps classes, native attrs and listeners on the table and updates its recipe variants', async () => {
  const targets: (EventTarget | null)[] = [];
  const view = await render<typeof DadsTable>(DadsTable, {
    props: { class: ['text-left', { 'w-full': true }] },
    attrs: {
      id: 'requests',
      'aria-label': 'Requests',
      'data-service': 'permits',
      onClick: (event: MouseEvent) => targets.push(event.currentTarget),
    },
    slots: { default: sampleRows },
  });
  const table = view.getByRole('table', { name: 'Requests' });
  const cell = table.getByRole('cell', { name: '8' });
  const root = table.element().parentElement;
  expect(root?.tagName).toBe('DIV');
  expect(root?.hasAttribute('id')).toBe(false);
  expect(root?.classList.contains('w-full')).toBe(false);
  await expect.element(table).toHaveAttribute('id', 'requests');
  await expect.element(table).toHaveAttribute('data-service', 'permits');
  await expect.element(table).toHaveClass('w-full');
  await expect.element(view.getByRole('region')).not.toBeInTheDocument();
  await expect.element(cell).toHaveStyle({ padding: '20px 16px', borderTopWidth: '0px' });
  await cell.click();
  expect(targets).toEqual([table.element()]);

  await view.rerender({ size: 'dense', striped: true, highlightRows: true, cellBorder: 'all' });
  await expect.element(cell).toHaveStyle({ padding: '12px 16px', borderTopWidth: '1px' });
  await expect.element(table).toHaveAttribute('data-cell-border', '');
  expect(root?.hasAttribute('data-row-stripe')).toBe(true);
  expect(root?.hasAttribute('data-row-hover-highlight')).toBe(true);
  await view.rerender({ cellBorder: 'bottom' });
  await expect.element(cell).toHaveStyle({ borderTopWidth: '0px', borderBottomWidth: '1px' });
});

test('Table accepts a rich caption slot without creating a scroll region', async () => {
  const view = await render(DadsTable, {
    slots: { caption: '<strong>Permit</strong> totals', default: sampleRows },
  });
  const table = view.getByRole('table', { name: 'Permit totals' });
  const caption = view.getByText('Permit', { exact: true }).element().closest('figcaption');
  expect(caption?.querySelector('strong')?.textContent).toBe('Permit');
  if (!caption) throw new Error('Expected a figure caption');
  await expect.element(table).toHaveAttribute('aria-labelledby', caption.id);
  await expect.element(view.getByRole('region')).not.toBeInTheDocument();
});

test('Table also accepts a native caption in its default slot', async () => {
  const view = await render(DadsTable, {
    slots: { default: `<caption>Permit totals</caption>${sampleRows}` },
  });
  const table = view.getByRole('table', { name: 'Permit totals' });
  expect(table.element().querySelector('caption')?.textContent).toBe('Permit totals');
  await expect.element(table).not.toHaveAttribute('aria-labelledby');
});

test('Tab goes directly to a link when the scrollable table fits', async () => {
  await page.viewport(1280, 900);
  const view = await render(DadsTable, {
    props: { scrollable: true, caption: 'Requests' },
    slots: { default: '<tbody><tr><td><a href="#request">Request</a></td></tr></tbody>' },
  });
  const region = view.getByRole('region', { name: 'Requests' }).element();
  expect(region.scrollWidth).toBe(region.clientWidth);
  await userEvent.tab();
  await expect.element(view.getByRole('link', { name: 'Request' })).toHaveFocus();
});

test('Table scrolls its named region on a 375px viewport without overflowing the page', async () => {
  await page.viewport(375, 740);
  const view = await render(TableExample);
  const region = view.getByRole('region', { name: /相談窓口の受付件数/ });
  const lastColumn = region.getByRole('columnheader', { name: '合計' });
  const viewport = region.element();
  const scroll = viewport.parentElement;
  if (!scroll) throw new Error('Expected a scroll area root');

  await expect.poll(() => scroll.hasAttribute('data-overflow-x')).toBe(true);
  expect(scroll.hasAttribute('data-at-x-start')).toBe(true);
  await expect.poll(() => getComputedStyle(scroll, '::after').width).toBe('24px');
  await expect.element(lastColumn).not.toBeInViewport();
  await userEvent.tab();
  await expect.element(region).toHaveFocus();
  await expect.element(region).toHaveStyle({ outlineWidth: '4px' });
  await userEvent.keyboard('{ArrowRight}');
  await expect.poll(() => viewport.scrollLeft).toBeGreaterThan(0);
  await expect.poll(() => scroll.hasAttribute('data-at-x-start')).toBe(false);
  await region.wheel({ delta: { x: viewport.scrollWidth } });
  await expect.element(lastColumn).toBeInViewport({ ratio: 0.99 });
  await expect.poll(() => scroll.hasAttribute('data-at-x-end')).toBe(true);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
});
