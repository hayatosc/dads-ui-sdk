import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import TableExample from '../../app/react/examples/table';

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
