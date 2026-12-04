import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { List } from '@dads-ui/react/list';
import ListExample from '../../apps/docs/src/examples/react/list';

test('caller classes can replace the native marker default', async () => {
  const screen = await render(
    <List className="[list-style-type:square]">
      <li>Item</li>
    </List>,
  );
  await expect.element(screen.getByRole('list')).toHaveStyle({ listStyleType: 'square' });
});

test('nests the numbered items inside their bullet parent and retains copyable fixed markers', async () => {
  const screen = await render(<ListExample />);
  const outer = screen.getByRole('list', { name: '講座の持ち物' });
  await expect.element(outer).toHaveStyle({ listStyleType: 'disc', paddingLeft: '32px' });
  const nested = outer.getByRole('list', { name: '必要書類の内訳' });
  const parent = nested.element().closest('li');
  expect(parent?.firstChild?.textContent).toBe('受付に必要な書類');
  expect(parent?.parentElement).toBe(outer.element());
  expect(parent).toHaveStyle({ display: 'list-item' });
  await expect.element(nested).toHaveStyle({ listStyleType: 'none' });
  const items = nested.getByRole('listitem');
  expect(items.elements().map((item) => item.textContent)).toEqual([
    '1. 参加申込書',
    '2. 本人確認書類',
  ]);
  await expect.element(items.first()).toHaveStyle({ paddingTop: '4px' });
  for (const number of ['1.', '2.']) {
    const marker = nested.getByText(number, { exact: true });
    await expect.element(marker).toBeVisible();
    await expect.element(marker).toHaveStyle({ minWidth: '32px' });
  }
});
