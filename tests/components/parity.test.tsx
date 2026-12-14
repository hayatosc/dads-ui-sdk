import type { ReactNode } from 'react';
import { expect, test } from 'vitest';
import { page, userEvent, type LocatorSelectors } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { createApp, h, type VNodeChild } from 'vue';
import { FileUpload } from '@dads-ui/react/file-upload';
import { PageNavigation } from '@dads-ui/react/page-navigation';
import { SearchBox } from '@dads-ui/react/search-box';
import { Select } from '@dads-ui/react/select';
import { Switch } from '@dads-ui/react/switch';
import { Table } from '@dads-ui/react/table';
import { Toc } from '@dads-ui/react/toc';
import VueFileUpload from '../../packages/vue/src/file-upload/FileUpload.vue';
import VuePageNavigation from '../../packages/vue/src/page-navigation/PageNavigation.vue';
import VueSearchBox from '../../packages/vue/src/search-box/SearchBox.vue';
import VueSelect from '../../packages/vue/src/select/Select.vue';
import VueSwitch from '../../packages/vue/src/switch/Switch.vue';
import VueTable from '../../packages/vue/src/table/Table.vue';
import VueToc from '../../packages/vue/src/toc/Toc.vue';

type Scope = LocatorSelectors & { container: HTMLElement };

/** Runs one scenario against the React and the Vue adapter, one after the other. */
async function inBoth(
  react: ReactNode,
  vue: () => VNodeChild,
  scenario: (scope: Scope, framework: 'react' | 'vue') => Promise<void>,
) {
  const reactScreen = await render(<>{react}</>);
  await scenario(reactScreen, 'react');
  await reactScreen.unmount();
  // vitest-browser-vue and vitest-browser-react declare conflicting page.render types.
  const container = document.body.appendChild(document.createElement('div'));
  // elementLocator would match the container by its text, which the scenarios change.
  container.dataset.testid = 'vue-parity';
  const app = createApp({ render: vue });
  app.mount(container);
  try {
    await scenario(Object.assign(page.getByTestId('vue-parity'), { container }), 'vue');
  } finally {
    app.unmount();
    container.remove();
  }
}

test('an out-of-range page is shown as the page the controls use', async () => {
  await inBoth(
    <PageNavigation label="結果" page={12} pageCount={10} onPageChange={() => {}} />,
    () => h(VuePageNavigation, { label: '結果', page: 12, pageCount: 10 }),
    async (scope) => {
      const nav = scope.getByRole('navigation', { name: '結果' });
      await expect.element(nav.getByText('10 / 10', { exact: true })).toBeVisible();
      await expect.element(nav.getByRole('button', { name: '前のページ' })).toBeVisible();
      expect(nav.getByRole('button', { name: '次のページ' }).elements()).toHaveLength(0);
    },
  );
});

test('the table of contents marks the link to the current fragment', async () => {
  const items = [
    { targetId: '申請方法', label: '申請方法' },
    { targetId: '問い合わせ先', label: '問い合わせ先' },
  ];
  const initialUrl = location.href;
  try {
    await inBoth(
      <>
        <Toc items={items} />
        {items.map(({ targetId, label }) => (
          <h2 key={targetId} id={targetId} tabIndex={-1}>
            {label}
          </h2>
        ))}
      </>,
      () => [
        h(VueToc, { items }),
        ...items.map(({ targetId, label }) => h('h2', { id: targetId, tabindex: -1 }, label)),
      ],
      async (scope) => {
        history.replaceState(history.state, '', initialUrl);
        const nav = scope.getByRole('navigation', { name: 'このページの目次' });
        const apply = nav.getByRole('link', { name: '申請方法' });
        const contact = nav.getByRole('link', { name: '問い合わせ先' });
        await apply.click();
        await expect.element(apply).toHaveAttribute('aria-current', 'location');
        await contact.click();
        await expect.element(contact).toHaveAttribute('aria-current', 'location');
        await expect.element(apply).not.toHaveAttribute('aria-current');
        history.back();
        await expect.element(apply).toHaveAttribute('aria-current', 'location');
      },
    );
  } finally {
    history.replaceState(history.state, '', initialUrl);
  }
});

test('a form reset the app cancels keeps the chosen files', async () => {
  await inBoth(
    <form onReset={(event) => event.preventDefault()}>
      <FileUpload label="添付" name="attachment" dropArea="none" />
      <button type="reset">取り消す</button>
    </form>,
    () =>
      h('form', { onReset: (event: Event) => event.preventDefault() }, [
        h(VueFileUpload, { label: '添付', name: 'attachment', dropArea: 'none' }),
        h('button', { type: 'reset' }, '取り消す'),
      ]),
    async (scope) => {
      const group = scope.getByRole('group', { name: '添付' });
      await group
        .getByRole('button', { name: /ファイルを選択/ })
        .upload(new File(['data'], 'kept.pdf', { type: 'application/pdf' }));
      await expect.element(group.getByRole('button', { name: 'kept.pdfを解除' })).toBeVisible();
      await scope.getByRole('button', { name: '取り消す' }).click();
      await new Promise((resolve) => setTimeout(resolve, 50));
      await expect.element(group.getByRole('button', { name: 'kept.pdfを解除' })).toBeVisible();
    },
  );
});

test('a select returns to its default on reset and keeps its choice when reset is canceled', async () => {
  let cancel = false;
  const onReset = (event: { preventDefault(): void }) => {
    if (cancel) event.preventDefault();
  };
  const options = [
    ['a', '窓口'],
    ['b', '郵送'],
  ] as const;
  await inBoth(
    <form onReset={onReset}>
      <Select label="受け取り方法" name="method" defaultValue="b">
        {options.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
      <button type="reset">戻す</button>
    </form>,
    () =>
      h('form', { onReset }, [
        h(VueSelect, { label: '受け取り方法', name: 'method', defaultValue: 'b' }, () =>
          options.map(([value, label]) => h('option', { value }, label)),
        ),
        h('button', { type: 'reset' }, '戻す'),
      ]),
    async (scope) => {
      const select = scope.getByRole('combobox', { name: '受け取り方法' });
      const form = select.element().closest('form');
      if (!form) throw new Error('Expected a form');
      const value = () => new FormData(form).get('method');
      cancel = false;
      await userEvent.selectOptions(select, 'a');
      await scope.getByRole('button', { name: '戻す' }).click();
      await expect.poll(value).toBe('b');
      cancel = true;
      await userEvent.selectOptions(select, 'a');
      await scope.getByRole('button', { name: '戻す' }).click();
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(value()).toBe('a');
    },
  );
});

test('disabled and read-only controls say so in their labels', async () => {
  await inBoth(
    <>
      <Switch label="通知" disabled />
      <SearchBox label="資料を検索" query={{ disabled: true }} />
      <SearchBox label="履歴を検索" query={{ readOnly: true }} />
    </>,
    () => [
      h(VueSwitch, { label: '通知', disabled: true }),
      h(VueSearchBox, { label: '資料を検索', query: { disabled: true } }),
      h(VueSearchBox, { label: '履歴を検索', query: { readonly: true } }),
    ],
    async (scope) => {
      await expect.element(scope.getByRole('switch', { name: '通知 無効' })).toBeDisabled();
      await expect
        .element(scope.getByRole('searchbox', { name: '資料を検索 無効' }))
        .toBeDisabled();
      await expect
        .element(scope.getByRole('searchbox', { name: '履歴を検索 編集不可' }))
        .toHaveAttribute('readonly');
    },
  );
});

test('a scrollable table that fits adds no tab stop before its first link', async () => {
  await page.viewport(1280, 900);
  const body = () => h('tbody', [h('tr', [h('td', [h('a', { href: '#request' }, 'Request')])])]);
  await inBoth(
    <Table scrollable caption="Requests">
      <tbody>
        <tr>
          <td>
            <a href="#request">Request</a>
          </td>
        </tr>
      </tbody>
    </Table>,
    () => h(VueTable, { scrollable: true, caption: 'Requests' }, { default: body }),
    async (scope) => {
      const region = scope.getByRole('region', { name: 'Requests' }).element();
      await expect.poll(() => region.scrollWidth).toBe(region.clientWidth);
      await userEvent.tab();
      await expect.element(scope.getByRole('link', { name: 'Request' })).toHaveFocus();
    },
  );
});
