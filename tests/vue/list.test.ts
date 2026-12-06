import { expect, test } from 'vitest';
import { render } from 'vitest-browser-vue';
import { h } from 'vue';
import { List } from '@dads-ui/vue/list';
import ListExample from '../../apps/docs/src/examples/vue/list.vue';

test('caller classes can replace the native marker default', async () => {
  const view = await render(List, {
    props: { class: '[list-style-type:square]' },
    slots: { default: () => h('li', 'Item') },
  });
  await expect.element(view.getByRole('list')).toHaveStyle({ listStyleType: 'square' });
});

test('List keeps native nesting, bullets and fixed numbers in the catalogue example', async () => {
  const view = await render(ListExample);
  const outer = view.getByRole('list', { name: '講座の持ち物' });
  const nested = outer.getByRole('list', { name: '必要書類の内訳' });
  expect(outer.element().tagName).toBe('UL');
  expect(nested.element().tagName).toBe('UL');
  const parent = nested.element().parentElement;
  expect(parent?.tagName).toBe('LI');
  expect(parent).toHaveStyle({ display: 'list-item' });
  expect(parent?.parentElement).toBe(outer.element());
  await expect.element(outer).not.toHaveAttribute('role');
  await expect.element(outer).toHaveAttribute('data-spacing', '4');
  await expect.element(outer).toHaveStyle({ listStyleType: 'disc', paddingLeft: '32px' });
  await expect.element(nested).toHaveAttribute('role', 'list');
  await expect.element(nested).toHaveAttribute('data-marker', 'number');
  await expect.element(nested).toHaveStyle({
    listStyleType: 'none',
    marginTop: '4px',
    marginBottom: '-4px',
  });

  const items = nested.getByRole('listitem');
  expect(items.elements().map((item) => item.textContent)).toEqual([
    '1. 参加申込書',
    '2. 本人確認書類',
  ]);
  await expect.element(items.first()).toHaveStyle({ paddingTop: '4px', paddingBottom: '4px' });
  for (const number of ['1.', '2.']) {
    const marker = nested.getByText(number, { exact: true });
    await expect.element(marker).toBeVisible();
    await expect.element(marker).toHaveStyle({ minWidth: '32px' });
  }
});

test('List aligns a literal marker inside a link and updates spacing while forwarding native attrs', async () => {
  const targets: (EventTarget | null)[] = [];
  const view = await render(List, {
    props: { marker: 'number', spacing: 12, class: ['pl-4', { 'text-right': true }] },
    attrs: {
      id: 'documents',
      'aria-label': 'Documents',
      'data-category': 'required',
      onClick: (event: MouseEvent) => {
        event.preventDefault();
        targets.push(event.currentTarget);
      },
    },
    slots: {
      default: () => h('li', h('a', { href: '#document' }, [h('span', '07. '), 'Application'])),
    },
  });
  const list = view.getByRole('list', { name: 'Documents' });
  const item = list.getByRole('listitem');
  const link = item.getByRole('link', { name: '07. Application' });
  const marker = link.getByText('07.', { exact: true });
  await expect.element(list).toHaveAttribute('id', 'documents');
  await expect.element(list).toHaveAttribute('data-category', 'required');
  await expect.element(list).toHaveAttribute('data-spacing', '12');
  await expect.element(list).toHaveStyle({ paddingLeft: '16px', textAlign: 'right' });
  await expect.element(item).toHaveStyle({ paddingTop: '12px', paddingBottom: '12px' });
  await expect.element(marker).toBeVisible();
  await expect.element(marker).toHaveStyle({ minWidth: '32px' });
  const range = document.createRange();
  range.selectNodeContents(link.element());
  expect(range.toString()).toBe('07. Application');
  await link.click();
  expect(targets).toEqual([list.element()]);

  await view.rerender({ marker: undefined, spacing: 0 });
  await expect.element(list).not.toHaveAttribute('role');
  await expect.element(list).not.toHaveAttribute('data-marker');
  await expect.element(list).toHaveAttribute('data-spacing', '0');
  await expect.element(list).toHaveStyle({ listStyleType: 'disc' });
  await expect.element(item).toHaveStyle({ paddingTop: '0px', paddingBottom: '0px' });
});
