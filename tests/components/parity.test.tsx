import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { renderToString } from 'react-dom/server.browser';
import { createSSRApp, defineComponent, h, shallowRef } from 'vue';
import { useState } from 'react';
import { renderToString as renderVueToString } from 'vue/server-renderer';
import { FileUpload } from '@dads-ui/react/file-upload';
import { ModalDialog } from '@dads-ui/react/modal-dialog';
import { PageNavigation } from '@dads-ui/react/page-navigation';
import { SearchBox } from '@dads-ui/react/search-box';
import { Select } from '@dads-ui/react/select';
import { Switch } from '@dads-ui/react/switch';
import { Table } from '@dads-ui/react/table';
import { Textarea } from '@dads-ui/react/textarea';
import { Toc } from '@dads-ui/react/toc';
import { UtilityLink } from '@dads-ui/react/utility-link';
import VueFileUpload from '../../packages/vue/src/file-upload/FileUpload.vue';
import VueModalDialog from '../../packages/vue/src/modal-dialog/ModalDialog.vue';
import VuePageNavigation from '../../packages/vue/src/page-navigation/PageNavigation.vue';
import VueSearchBox from '../../packages/vue/src/search-box/SearchBox.vue';
import VueSelect from '../../packages/vue/src/select/Select.vue';
import VueSwitch from '../../packages/vue/src/switch/Switch.vue';
import VueTable from '../../packages/vue/src/table/Table.vue';
import VueTextarea from '../../packages/vue/src/textarea/Textarea.vue';
import VueToc from '../../packages/vue/src/toc/Toc.vue';
import VueUtilityLink from '../../packages/vue/src/utility-link/UtilityLink.vue';
import { inBoth } from '../support/in-both';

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

test('a textarea counts a CRLF line break as the one character the field shows', async () => {
  // Submitted forms send CRLF, so a model loaded from one commonly carries it.
  const note = 'a\r\nb';
  await inBoth(
    <Textarea label="メモ" characterLimit={10} value={note} onChange={() => {}} />,
    () => h(VueTextarea, { label: 'メモ', characterLimit: 10, modelValue: note }),
    async (scope) => {
      await expect.element(scope.getByText('3 / 10', { exact: false })).toBeVisible();
    },
  );
  const reactHtml = renderToString(
    <Textarea label="メモ" characterLimit={10} value={note} onChange={() => {}} />,
  );
  const vueHtml = await renderVueToString(
    createSSRApp(() => h(VueTextarea, { label: 'メモ', characterLimit: 10, modelValue: note })),
  );
  for (const html of [reactHtml, vueHtml])
    expect(new DOMParser().parseFromString(html, 'text/html').body.textContent).toContain('3 / 10');
});

test('a modal whose owner declines a native close stays open', async () => {
  // An owner that asks before discarding changes keeps open=true; a dialog form still closes it.
  const form = (submit: string) => [h('form', { method: 'dialog' }, [h('button', submit)])];
  await inBoth(
    <ModalDialog open title="編集" onOpenChange={() => {}}>
      <form method="dialog">
        <button>保存して閉じる</button>
      </form>
    </ModalDialog>,
    () =>
      h(
        VueModalDialog,
        { open: true, 'onUpdate:open': () => {} },
        { title: () => '編集', default: () => form('保存して閉じる') },
      ),
    async (scope) => {
      const dialog = scope.getByRole('dialog', { name: '編集' });
      await expect.element(dialog).toBeVisible();
      await scope.getByRole('button', { name: '保存して閉じる' }).click();
      await new Promise((resolve) => setTimeout(resolve, 50));
      await expect.element(dialog).toBeVisible();
      expect(dialog.element()).toHaveProperty('open', true);
    },
  );
});

test('a modal whose owner accepts a native close stays closed', async () => {
  function ReactOwner() {
    const [open, setOpen] = useState(true);
    return (
      <ModalDialog open={open} title="編集" onOpenChange={setOpen}>
        <form method="dialog">
          <button>保存して閉じる</button>
        </form>
      </ModalDialog>
    );
  }
  const VueOwner = defineComponent(() => {
    const open = shallowRef(true);
    return () =>
      h(
        VueModalDialog,
        { open: open.value, 'onUpdate:open': (value: boolean) => (open.value = value) },
        {
          title: () => '編集',
          default: () => [h('form', { method: 'dialog' }, [h('button', '保存して閉じる')])],
        },
      );
  });
  await inBoth(
    <ReactOwner />,
    () => h(VueOwner),
    async (scope) => {
      const dialog = scope.getByRole('dialog', { name: '編集' });
      await expect.element(dialog).toBeVisible();
      await scope.getByRole('button', { name: '保存して閉じる' }).click();
      await new Promise((resolve) => setTimeout(resolve, 50));
      await expect.element(dialog).not.toBeInTheDocument();
    },
  );
});

test('a utility link opening a new tab says so whatever the case of _blank', async () => {
  await inBoth(
    <UtilityLink href="/guide" target="_BLANK">
      手引き
    </UtilityLink>,
    () => h(VueUtilityLink, { href: '/guide', target: '_BLANK' }, () => '手引き'),
    async (scope) => {
      await expect
        .element(scope.getByRole('link'))
        .toHaveAccessibleName('手引き 新規タブで開きます');
    },
  );
});
