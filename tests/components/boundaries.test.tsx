import { renderToString as renderReact } from 'react-dom/server.browser';
import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { createSSRApp, h } from 'vue';
import { renderToString as renderVue } from 'vue/server-renderer';
import { SearchBox } from '@dads-ui/react/search-box';
import { Select } from '@dads-ui/react/select';
import { Toc } from '@dads-ui/react/toc';
import VueSearchBox from '../../packages/vue/src/search-box/SearchBox.vue';
import VueSelect from '../../packages/vue/src/select/Select.vue';
import VueToc from '../../packages/vue/src/toc/Toc.vue';
import { inBoth } from '../support/in-both';

const methods = [
  ['counter', '窓口'],
  ['mail', '郵送'],
  ['online', 'オンライン'],
] as const;

test('an aria-disabled select stays focusable but ignores the pointer and arrow keys', async () => {
  await inBoth(
    <>
      <Select label="受け取り方法" name="method" defaultValue="mail" aria-disabled="true">
        {methods.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
      <button type="button">次へ</button>
    </>,
    () => [
      h(
        VueSelect,
        { label: '受け取り方法', name: 'method', defaultValue: 'mail', ariaDisabled: 'true' },
        () => methods.map(([value, label]) => h('option', { value }, label)),
      ),
      h('button', { type: 'button' }, '次へ'),
    ],
    async (scope) => {
      const select = scope.getByRole('combobox', { name: /受け取り方法/ });
      const node = select.element();
      if (!(node instanceof HTMLSelectElement)) throw new Error('Expected a native select');
      const press = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
      node.dispatchEvent(press);
      expect(press.defaultPrevented).toBe(true);
      // Playwright treats aria-disabled as disabled and will not click it.
      node.focus();
      await expect.element(select).toHaveFocus();
      await userEvent.keyboard('{ArrowDown}');
      expect(node.value).toBe('mail');
      await userEvent.tab();
      await expect.element(scope.getByRole('button', { name: '次へ' })).toHaveFocus();
    },
  );
});

test('the table of contents resolves an encoded fragment and survives a malformed one', async () => {
  const items = [
    { targetId: '申請方法', label: '申請方法' },
    { targetId: '問い合わせ先', label: '問い合わせ先' },
  ];
  const headings = <T,>(create: (id: string, label: string) => T) =>
    items.map(({ targetId, label }) => create(targetId, label));
  const initialUrl = location.href;
  for (const [fragment, current] of [
    [encodeURIComponent('問い合わせ先'), '問い合わせ先'],
    ['%E5%95%8F%E3', undefined],
  ] as const) {
    history.replaceState(history.state, '', `#${fragment}`);
    try {
      await inBoth(
        <>
          <Toc items={items} />
          {headings((id, label) => (
            <h2 key={id} id={id}>
              {label}
            </h2>
          ))}
        </>,
        () => [h(VueToc, { items }), ...headings((id, label) => h('h2', { id }, label))],
        async (scope) => {
          const nav = scope.getByRole('navigation', { name: 'このページの目次' });
          await expect.element(nav.getByRole('link', { name: '申請方法' })).toBeVisible();
          for (const { label } of items) {
            const link = nav.getByRole('link', { name: label });
            if (label === current)
              await expect.element(link).toHaveAttribute('aria-current', 'location');
            else await expect.element(link).not.toHaveAttribute('aria-current');
          }
        },
      );
    } finally {
      history.replaceState(history.state, '', initialUrl);
    }
  }
});

test('a controlled search scope whose owner declines the change keeps its value', async () => {
  const options = [
    ['', 'すべて'],
    ['news', 'お知らせ'],
  ] as const;
  await inBoth(
    <SearchBox
      label="サイト内検索"
      scope={{
        label: '検索対象',
        name: 'scope',
        value: '',
        onChange: () => {},
        options: options.map(([value, label]) => ({ value, label })),
      }}
    />,
    () =>
      h(
        VueSearchBox,
        { label: 'サイト内検索', scope: { label: '検索対象', name: 'scope', value: '' } },
        { scope: () => options.map(([value, label]) => h('option', { value }, label)) },
      ),
    async (scope) => {
      const select = scope.getByRole('combobox', { name: '検索対象' });
      const node = select.element();
      if (!(node instanceof HTMLSelectElement)) throw new Error('Expected a native select');
      await userEvent.selectOptions(select, 'news');
      await expect.poll(() => node.value).toBe('');
    },
  );
});

test('server HTML selects a default option inside an optgroup', async () => {
  const grouped = [
    ['窓口', [['counter', '本庁舎']]],
    [
      '郵送',
      [
        ['mail', '普通郵便'],
        ['express', '速達'],
      ],
    ],
  ] as const;
  const reactHtml = renderReact(
    <Select label="受け取り方法" name="method" defaultValue="express">
      {grouped.map(([group, entries]) => (
        <optgroup key={group} label={group}>
          {entries.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </optgroup>
      ))}
    </Select>,
  );
  const vueHtml = await renderVue(
    createSSRApp({
      render: () =>
        h(VueSelect, { label: '受け取り方法', name: 'method', defaultValue: 'express' }, () =>
          grouped.map(([group, entries]) =>
            h(
              'optgroup',
              { label: group },
              entries.map(([value, label]) => h('option', { value }, label)),
            ),
          ),
        ),
    }),
  );
  for (const html of [reactHtml, vueHtml]) {
    const select = new DOMParser().parseFromString(html, 'text/html').querySelector('select');
    expect(select?.value).toBe('express');
    expect(
      [...(select?.querySelectorAll<HTMLOptionElement>('option[selected]') ?? [])].map(
        (o) => o.value,
      ),
    ).toEqual(['express']);
  }
});
