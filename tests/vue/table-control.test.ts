import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, ref } from 'vue';
import { TableControl, TableControlPagination } from '@dads-ui/vue/table-control';
import TableControlExample from '../../apps/docs/src/examples/vue/table-control.vue';
import TableControlModel from './TableControlModel.vue';

test('TableControlSearch filters a named native table only on submit and restores it on reset', async () => {
  const view = await render(TableControlExample);
  const table = view.getByRole('table', { name: '手続別の担当窓口一覧' });
  const search = view.getByRole('search', { name: '手続名または担当窓口' });
  const input = search.getByRole('searchbox', { name: '手続名または担当窓口' });
  const count = search.getByRole('status');
  const reset = search.getByRole('button', { name: 'リセット' });
  const pagination = view.getByRole('navigation', { name: '一覧のページ' });
  const previous = pagination.getByRole('button', { name: '前のページ' });
  const next = pagination.getByRole('button', { name: '次のページ' });
  const csv = view.getByRole('link', { name: 'CSVダウンロード' });

  expect(table.element().tagName).toBe('TABLE');
  expect(table.element().querySelector('caption')?.textContent?.trim()).toBe(
    '手続別の担当窓口一覧',
  );
  expect(
    table
      .getByRole('columnheader')
      .elements()
      .map((cell) => cell.getAttribute('scope')),
  ).toEqual(['col', 'col']);
  for (const control of [search, csv, pagination]) {
    expect(table.element()).not.toContainElement(control.element());
  }
  await expect.element(count).toHaveTextContent('6 件');
  await next.click();
  await expect.element(pagination.getByText('2 / 3')).toBeVisible();
  await input.fill('  市民窓口  ');
  await expect.element(count).toHaveTextContent('6 件');
  await userEvent.keyboard('{Enter}');
  await expect.element(count).toHaveTextContent('3 件');
  await expect.element(pagination.getByText('1 / 2')).toBeVisible();
  await expect.element(table.getByRole('cell', { name: '住民票の写し' })).toBeVisible();
  await expect.element(table.getByRole('cell', { name: '納税証明書' })).not.toBeInTheDocument();
  await expect.element(table.getByRole('cell', { name: '戸籍証明書' })).not.toBeInTheDocument();
  await expect.element(csv).toHaveAttribute('download', '手続一覧.csv');
  const href = csv.element().getAttribute('href') ?? '';
  expect(href).toMatch(/^data:text\/csv;charset=utf-8,/);
  expect(decodeURIComponent(href.slice(href.indexOf(',') + 1))).toBe(
    '\uFEFF手続名,担当窓口\r\n住民票の写し,市民窓口\r\n印鑑登録証明書,市民窓口\r\n戸籍証明書,市民窓口',
  );
  await next.click();
  await expect.element(pagination.getByText('2 / 2')).toBeVisible();
  await expect.element(table.getByRole('cell', { name: '戸籍証明書' })).toBeVisible();
  await expect.poll(() => table.getByRole('row').elements()).toHaveLength(2);

  await input.fill('該当なし');
  await search.getByRole('button', { name: '検索' }).click();
  await expect.element(count).toHaveTextContent('0 件');
  await expect
    .element(table.getByRole('cell', { name: '該当する手続はありません。' }))
    .toHaveAttribute('colspan', '2');
  await expect.element(pagination.getByText('0 / 0')).toBeVisible();
  await expect.element(previous).toHaveAttribute('disabled');
  await expect.element(next).toHaveAttribute('disabled');

  await reset.click();
  await expect.element(input).toHaveValue('');
  await expect.element(count).toHaveTextContent('6 件');
  await expect.element(pagination.getByText('1 / 3')).toBeVisible();
  await expect.element(table.getByRole('cell', { name: '納税証明書' })).toBeVisible();
});

test('TableControlPagination and TableControlPageSize use native buttons to page and reset the view', async () => {
  const view = await render(TableControlExample);
  const table = view.getByRole('table', { name: '手続別の担当窓口一覧' });
  const pagination = view.getByRole('navigation', { name: '一覧のページ' });
  const previous = pagination.getByRole('button', { name: '前のページ' });
  const next = pagination.getByRole('button', { name: '次のページ' });
  const group = view.getByRole('group', { name: '1ページあたりの表示件数' });
  const two = group.getByRole('button', { name: '2件' });
  const four = group.getByRole('button', { name: '4件' });
  const six = group.getByRole('button', { name: '6件' });

  await expect.element(previous).toHaveAttribute('disabled');
  await expect.element(next).toHaveStyle({ width: '44px', height: '44px', borderRadius: '50%' });
  await expect.element(pagination.getByText('1 / 3')).toHaveAttribute('aria-live', 'polite');
  await expect.element(two).toHaveAttribute('aria-pressed', 'true');
  expect(table.element()).not.toContainElement(group.element());

  view.getByRole('link', { name: 'CSVダウンロード' }).element().focus();
  await userEvent.tab();
  await expect.element(next).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect.element(pagination.getByText('2 / 3')).toBeVisible();
  await expect.element(table.getByRole('cell', { name: '印鑑登録証明書' })).toBeVisible();
  await userEvent.keyboard(' ');
  await expect.element(pagination.getByText('3 / 3')).toBeVisible();
  await expect.element(next).toHaveAttribute('disabled');
  await previous.click();
  await expect.element(pagination.getByText('2 / 3')).toBeVisible();

  await two.click();
  await expect.element(pagination.getByText('1 / 3')).toBeVisible();
  await next.click();
  await four.click();
  await expect.element(two).toHaveAttribute('aria-pressed', 'false');
  await expect.element(four).toHaveAttribute('aria-pressed', 'true');
  await expect.element(pagination.getByText('1 / 2')).toBeVisible();
  expect(table.getByRole('row').elements()).toHaveLength(5);

  await six.click();
  await expect.element(pagination.getByText('1 / 1')).toBeVisible();
  await expect.element(previous).toHaveAttribute('disabled');
  await expect.element(next).toHaveAttribute('disabled');
  expect(table.getByRole('row').elements()).toHaveLength(7);
});

test('TableControlPagination updates the owner model when the page count shrinks below it', async () => {
  const view = await render(TableControlModel, {
    props: { rows: ['First request', 'Second request', 'Third request'] },
  });
  const table = view.getByRole('table', { name: 'Requests' });
  const pagination = view.getByRole('navigation', { name: '一覧のページ' });

  await expect.element(view.getByText('Page model: 3')).toBeVisible();
  await expect.element(pagination.getByText('3 / 3')).toBeVisible();
  await expect.element(table.getByRole('cell', { name: 'Third request' })).toBeVisible();

  await view.rerender({ rows: ['First request'] });
  const pageStatus = pagination.getByText('1 / 1');
  await expect.element(pageStatus).toBeVisible();
  await expect.element(pageStatus).toHaveAttribute('aria-live', 'polite');
  await expect.element(pageStatus).toHaveAttribute('aria-atomic', 'true');
  await expect.element(view.getByText('Page model: 1')).toBeVisible();
  await expect.element(table.getByRole('cell', { name: 'First request' })).toBeVisible();
  expect(view.emitted('pageUpdate')).toEqual([[1]]);

  await view.rerender({ rows: [] });
  await expect.element(pagination.getByText('0 / 0')).toBeVisible();
  await expect.element(view.getByText('Page model: 1')).toBeVisible();
  expect(view.emitted('pageUpdate')).toEqual([[1]]);
});

test('TableControlPagination moves an owner page beyond the count back on mount', async () => {
  const view = await render(TableControlModel, {
    props: { rows: ['First request', 'Second request'] },
  });
  await expect.element(view.getByText('Page model: 2')).toBeVisible();
  await expect
    .element(
      view.getByRole('table', { name: 'Requests' }).getByRole('cell', { name: 'Second request' }),
    )
    .toBeVisible();
  expect(view.emitted('pageUpdate')).toEqual([[2]]);
});

test('TableControlPagination moves an owner page set beyond the same count back', async () => {
  const Owner = defineComponent({
    setup() {
      const page = ref(1);
      return () => [
        h(TableControlPagination, {
          pageCount: 3,
          page: page.value,
          'onUpdate:page': (value: number) => (page.value = value),
        }),
        h('button', { type: 'button', onClick: () => (page.value = 9) }, 'Jump'),
        h('output', null, `Owner page: ${page.value}`),
      ];
    },
  });
  const view = await render(Owner);
  const pagination = view.getByRole('navigation', { name: '一覧のページ' });
  await expect.element(pagination.getByText('1 / 3')).toBeVisible();

  await view.getByRole('button', { name: 'Jump' }).click();
  await expect.element(view.getByText('Owner page: 3')).toBeVisible();
  await expect.element(pagination.getByText('3 / 3')).toBeVisible();
});

test('TableControlPageSize does not emit select from a disabled fieldset', async () => {
  const view = await render(TableControlModel, { props: { rows: [], loading: true } });
  const group = view.getByRole('group', { name: '1ページあたりの表示件数' });
  const four = group.getByRole('button', { name: '4件' });

  await expect.element(group).toHaveAttribute('disabled');
  await expect.element(four).toBeDisabled();
  await four.click({ force: true });
  expect(view.emitted('select')).toBeUndefined();

  await view.rerender({ loading: false });
  await four.click();
  expect(view.emitted('select')).toEqual([[4]]);
});

test('TableControl leaves sorting and selection in the slotted table with no unused bars', async () => {
  const view = await render(
    defineComponent(() => {
      const descending = ref(false);
      return () =>
        h(
          TableControl,
          { 'data-controls': 'requests', class: ['gap-0', { 'text-left': true }] },
          {
            default: () =>
              h('table', [
                h('caption', 'Requests'),
                h('thead', [
                  h('tr', [
                    h(
                      'th',
                      { scope: 'col', 'aria-sort': descending.value ? 'descending' : 'ascending' },
                      [
                        h(
                          'button',
                          { type: 'button', onClick: () => (descending.value = !descending.value) },
                          'Sort requests',
                        ),
                      ],
                    ),
                  ]),
                ]),
                h(
                  'tbody',
                  (descending.value ? ['Tax', 'Permit'] : ['Permit', 'Tax']).map((name) =>
                    h('tr', { key: name }, [
                      h('td', [h('label', [h('input', { type: 'checkbox' }), name])]),
                    ]),
                  ),
                ),
              ]),
          },
        );
    }),
  );
  const table = view.getByRole('table', { name: 'Requests' });
  const root = table.element().parentElement;
  const sort = table.getByRole('button', { name: 'Sort requests' });
  const selected = table.getByRole('checkbox', { name: 'Permit' });
  expect(root?.getAttribute('data-controls')).toBe('requests');
  expect(root?.children).toHaveLength(1);
  if (!root) throw new Error('Expected a TableControl root');
  expect(getComputedStyle(root).gap).toBe('0px');

  await selected.click();
  await sort.click();
  await expect.element(table.getByRole('columnheader')).toHaveAttribute('aria-sort', 'descending');
  expect(
    table
      .getByRole('row')
      .elements()
      .slice(1)
      .map((row) => row.textContent),
  ).toEqual(['Tax', 'Permit']);
  await expect.element(selected).toBeChecked();
});
