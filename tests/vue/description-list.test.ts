import { h } from 'vue';
import { expect, test } from 'vitest';
import { render } from 'vitest-browser-vue';
import { styles } from '@dads-ui/styles/description-list';
import DescriptionList, { DescriptionListItem } from '@dads-ui/vue/description-list';
import DescriptionListExample from '../../app/vue/examples/description-list.vue';

test('DescriptionList groups each bullet term before its own indented definition', async () => {
  const view = await render(DescriptionListExample);
  const list = view.container.querySelector('dl[data-marker="bullet"]');
  const terms = view.getByRole('term').elements();
  const definitions = view.getByRole('definition').elements();
  expect(terms.map((term) => term.textContent)).toEqual(['受付時間', '受付場所']);
  expect(definitions.map((definition) => definition.textContent?.trim())).toEqual([
    '平日の午前9時から午後5時まで',
    '市民センターの総合窓口',
  ]);
  expect(list).not.toBeNull();
  expect(list).toHaveStyle({ rowGap: '8px' });
  expect(list?.children).toHaveLength(2);
  for (const [index, term] of terms.entries()) {
    expect(term.tagName).toBe('DT');
    expect(term.parentElement?.tagName).toBe('DIV');
    expect(term.parentElement?.parentElement).toBe(list);
    expect(term.parentElement?.children).toHaveLength(2);
    expect(term.nextElementSibling).toBe(definitions[index]);
    expect(definitions[index]?.tagName).toBe('DD');
    expect(term).toHaveStyle({ display: 'list-item', listStyleType: 'disc', marginLeft: '32px' });
    expect(definitions[index]).toHaveStyle({ marginLeft: '32px' });
  }
});

test('DescriptionList custom mode styles the first span with or without the marker slot', async () => {
  const view = await render(DescriptionList, {
    props: { marker: 'custom', class: ['gap-y-4', { 'text-left': true }] },
    attrs: { id: 'services', 'aria-label': '窓口サービス' },
    slots: {
      default: () => [
        h(
          DescriptionListItem,
          { id: 'receipt' },
          {
            marker: () =>
              h('img', {
                alt: '優先',
                src: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
              }),
            term: () => h('span', '届出'),
            default: () => h('p', '一階で受け付けます。'),
          },
        ),
        h(DescriptionListItem, null, {
          term: () => h('span', '相談'),
          default: () => '二階で受け付けます。',
        }),
      ],
    },
  });

  const list = view.container.querySelector('dl');
  expect(list).toHaveAttribute('id', 'services');
  expect(list).toHaveAttribute('aria-label', '窓口サービス');
  expect(list).toHaveClass('dads-description-list', 'text-left');
  expect(list).not.toHaveClass('gap-y-2');
  expect(list).toHaveStyle({ rowGap: '16px' });

  const image = view.getByRole('img', { name: '優先' });
  const markedTerm = view.getByRole('term').filter({ hasText: '届出' }).element();
  expect(markedTerm.parentElement).toHaveAttribute('id', 'receipt');
  const marker = image.element().parentElement;
  expect(markedTerm.getAttributeNames()).toEqual([]);
  expect(marker).toBe(markedTerm.firstElementChild);
  expect(marker).toHaveStyle({ display: 'inline-block', minWidth: '32px' });
  expect(markedTerm.lastElementChild).toHaveTextContent('届出');
  expect(markedTerm.lastElementChild).toHaveStyle({ display: 'inline', minWidth: '0px' });
  expect(markedTerm.nextElementSibling?.firstElementChild).toHaveTextContent(
    '一階で受け付けます。',
  );
  expect(markedTerm.nextElementSibling).toHaveStyle({ marginLeft: '32px' });

  const unmarkedTerm = view.getByRole('term').filter({ hasText: '相談' }).element();
  expect(unmarkedTerm.children).toHaveLength(1);
  expect(unmarkedTerm.firstElementChild).toHaveStyle({ display: 'inline-block', minWidth: '32px' });
  expect(unmarkedTerm.getAttributeNames()).toEqual([]);
  expect(unmarkedTerm.nextElementSibling).toHaveTextContent('二階で受け付けます。');
});

test('DescriptionList custom mode styles raw leading spans in nested lists', async () => {
  const view = await render(DescriptionList, {
    props: { marker: 'custom' },
    slots: {
      default: () =>
        h('div', [
          h('dt', [h('span', '2.'), '手続き']),
          h('dd', [
            h(DescriptionList, null, {
              default: () => [
                h('dt', [h('span', '3.'), '関連手続き']),
                h('dd', '三階で受け付けます。'),
              ],
            }),
          ]),
        ]),
    },
  });

  for (const label of ['2.', '3.']) {
    expect(view.getByText(label, { exact: true }).element()).toHaveStyle({
      display: 'inline-block',
      minWidth: '32px',
    });
  }
});

test('DescriptionList bullet mode also styles raw terms in nested lists', async () => {
  const view = await render(DescriptionList, {
    props: { marker: 'bullet' },
    slots: {
      default: () =>
        h(DescriptionListItem, null, {
          term: () => 'Outer',
          default: () =>
            h(DescriptionList, null, {
              default: () => [h('dt', 'Inner'), h('dd', 'Nested definition')],
            }),
        }),
    },
  });
  const list = view.container.querySelector('dl');
  const [outerTerm, innerTerm] = view.getByRole('term').elements();
  expect(list).toHaveAttribute('data-marker', 'bullet');
  expect(innerTerm?.parentElement).not.toHaveAttribute('data-marker');
  for (const term of [outerTerm, innerTerm]) {
    expect(term).toHaveStyle({
      display: 'list-item',
      fontWeight: '700',
      listStyleType: 'disc',
      marginLeft: '32px',
    });
    expect(term?.nextElementSibling).toHaveStyle({ marginLeft: '32px' });
  }
});

test('DescriptionList defaults to unmarked terms while keeping definitions indented', async () => {
  const view = await render(DescriptionList, {
    slots: {
      default: () =>
        h(DescriptionListItem, null, {
          term: () => '窓口',
          default: () => '一階',
        }),
    },
  });

  const list = view.container.querySelector('dl');
  expect(list).not.toHaveAttribute('data-marker');
  expect(list).toHaveAttribute('class', styles.root);
  await expect.element(view.getByRole('term')).toHaveStyle({ display: 'block', marginLeft: '0px' });
  await expect.element(view.getByRole('definition')).toHaveStyle({ marginLeft: '32px' });
});
