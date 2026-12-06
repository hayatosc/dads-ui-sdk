import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { h } from 'vue';
import { NoticeBlock } from '@dads-ui/vue/notice-block';
import NoticeBlockExample from '../../apps/docs/src/examples/vue/notice-block.vue';

test('NoticeBlock example labels the note and describes the field with visible supplemental help', async () => {
  const view = await render(NoticeBlockExample);
  const note = view.getByRole('note', { name: /補足\s*記入例/ });
  const heading = note.getByRole('heading', { level: 3, name: /記入例/ });
  const phone = view.getByRole('textbox', { name: '電話番号' });
  const example = note.getByText('例：03-1234-5678', { exact: true });
  await expect.element(note).toHaveAttribute('aria-labelledby', heading.element().id);
  await expect
    .element(note)
    .toHaveStyle({ borderLeftWidth: '5px', backgroundColor: 'rgb(240, 249, 255)' });
  await expect.element(phone).toHaveAttribute('aria-describedby', example.element().id);
  await expect.element(phone).toHaveAccessibleDescription('例：03-1234-5678');
  await expect.element(example).toBeVisible();

  const summary = note.getByText('内線がある場合の例', { exact: true });
  const details = summary.element().parentElement;
  expect(details?.tagName).toBe('DETAILS');
  expect(details?.firstElementChild?.tagName).toBe('SUMMARY');
  const extra = note.getByText('03-1234-5678（内線123）', { exact: true });
  await expect.element(extra).not.toBeVisible();
  await phone.click();
  await userEvent.tab();
  await expect.element(summary).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect.element(extra).toBeVisible();
  await expect.element(summary).toHaveFocus();
  await userEvent.keyboard(' ');
  await expect.element(extra).not.toBeVisible();
  await expect.element(example).toBeVisible();
});

test('NoticeBlock needs no heading and does not hide requirements or expose closed disclosure links to Tab', async () => {
  const view = await render({
    render: () =>
      h('div', [
        h('label', [
          '受付番号（必須）',
          h('input', { required: true, 'aria-describedby': 'number-format' }),
        ]),
        h('p', { id: 'number-format' }, '6桁の数字を入力してください。'),
        h(NoticeBlock, null, {
          default: () =>
            h('details', [
              h('summary', '受付番号の確認方法'),
              h('p', [h('a', { href: '#number-format' }, '通知書の例を見る')]),
            ]),
        }),
        h('button', { type: 'button' }, '次へ'),
      ]),
  });
  const note = view.getByRole('note', { name: '', exact: true });
  const field = view.getByRole('textbox', { name: '受付番号（必須）' });
  const format = view.getByText('6桁の数字を入力してください。');
  const summary = note.getByText('受付番号の確認方法');
  const link = note.getByText('通知書の例を見る');
  const next = view.getByRole('button', { name: '次へ' });
  await expect.element(note).not.toHaveAttribute('aria-labelledby');
  expect(note.element().querySelector(':scope > :is(h2,h3,h4,h5,h6)')).toBeNull();
  await expect
    .element(note)
    .toHaveStyle({ borderLeftWidth: '1px', backgroundColor: 'rgb(255, 255, 255)' });
  await expect.element(field).toBeRequired();
  await expect.element(field).toHaveAccessibleDescription('6桁の数字を入力してください。');
  await expect.element(format).toBeVisible();
  await expect.element(link).not.toBeVisible();

  await field.click();
  await userEvent.tab();
  await expect.element(summary).toHaveFocus();
  await userEvent.tab();
  await expect.element(next).toHaveFocus();
  await userEvent.tab({ shift: true });
  await userEvent.keyboard('{Enter}');
  await expect.element(format).toBeVisible();
  await userEvent.tab();
  await expect.element(link).toHaveFocus();
  await userEvent.tab({ shift: true });
  await userEvent.keyboard(' ');
  await expect.element(link).not.toBeVisible();
  await expect.element(format).toBeVisible();
});

test('NoticeBlock forwards root attrs and updates heading and recipe without losing its label', async () => {
  const targets: (EventTarget | null)[] = [];
  const view = await render(NoticeBlock, {
    attrs: {
      id: 'number-help',
      'data-help': 'number',
      onClick: (event: MouseEvent) => targets.push(event.currentTarget),
    },
    slots: { heading: '受付番号について', default: () => h('p', '通知書に記載されています。') },
  });
  const note = view.getByRole('note', { name: '受付番号について' });
  const title = note.getByText('受付番号について');
  const id = title.element().id;
  expect(title.element().tagName).toBe('DIV');
  expect(id).not.toBe('');
  await expect.element(note).toHaveAttribute('aria-labelledby', id);
  await expect.element(note).toHaveAttribute('id', 'number-help');
  await expect.element(note).toHaveAttribute('data-help', 'number');
  await expect.element(note).toHaveAttribute('data-color', 'gray');
  await expect.element(note).toHaveAttribute('data-style', 'border-rounded');
  await title.click();
  expect(targets).toEqual([note.element()]);

  await view.rerender({
    headingAs: 'h2',
    variant: 'fill-rounded',
    color: 'light-blue',
    class: ['rounded-none', { 'px-6': true }],
  });
  await expect.element(note.getByRole('heading', { level: 2 })).toHaveAttribute('id', id);
  await expect.element(note).toHaveAttribute('data-color', 'light-blue');
  await expect.element(note).toHaveAttribute('data-style', 'fill-rounded');
  await expect.element(note).toHaveStyle({
    borderRadius: '0px',
    paddingInline: '24px',
    backgroundColor: 'rgb(240, 249, 255)',
  });
  await expect.element(note.getByText('通知書に記載されています。')).toBeVisible();
});
