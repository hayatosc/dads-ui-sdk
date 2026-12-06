import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, ref } from 'vue';
import { ResourceList, ResourceListItem } from '@dads-ui/vue/resource-list';
import ResourceListExample from '../../apps/docs/src/examples/vue/resource-list.vue';

test('ResourceList resets a caller margin on the label slot', async () => {
  const view = await render(
    defineComponent(
      () => () =>
        h(ResourceList, { 'aria-label': 'Guides' }, () =>
          h(
            ResourceListItem,
            { title: 'Procedure', href: '#procedure', interaction: 'whole' },
            { label: () => h('span', { class: 'm-8' }, 'Guide') },
          ),
        ),
    ),
  );
  await expect.element(view.getByText('Guide')).toHaveStyle({ marginTop: '0px' });
});

test('ResourceList exposes real whole and inline links with the requested heading level', async () => {
  const view = await render(ResourceListExample);
  const list = view.getByRole('list', { name: '資料一覧' });
  const whole = list.getByRole('link', { name: /手続きの流れ/ });
  const inline = list.getByRole('link', { name: '注意事項', exact: true });
  await expect.element(whole).toHaveAttribute('href', '#procedure');
  await expect
    .element(whole)
    .toHaveAccessibleName('手続きの流れ ガイド 転入時の手順を確認できます。');
  await expect
    .element(whole.getByRole('heading', { level: 3, name: '手続きの流れ' }))
    .toBeVisible();
  const title = list.getByRole('heading', { level: 3, name: '注意事項' });
  expect(title.element().contains(inline.element())).toBe(true);
  expect(list.element().tagName).toBe('UL');
  const rows = list.getByRole('listitem').elements();
  expect(rows.map((row) => row.parentElement)).toEqual([list.element(), list.element()]);
  expect(rows.map((row) => row.querySelectorAll('a[href]').length)).toEqual([1, 1]);
  await expect.element(list.getByRole('listitem').first()).toHaveStyle({
    borderRadius: '0px',
    borderBottomWidth: '1px',
  });

  const initialUrl = location.href;
  try {
    await userEvent.tab();
    await expect.element(whole).toHaveFocus();
    await userEvent.tab();
    await expect.element(inline).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(location.hash).toBe('#notes');
    expect(document.activeElement?.id).toBe('notes');
  } finally {
    history.replaceState(history.state, '', initialUrl);
  }
});

test('ResourceListItem separates whole and inline selection, disabled status and the action', async () => {
  const view = await render(ResourceListExample);
  const materials = view.getByRole('group', { name: '印刷する資料' });
  const check = materials.getByRole('checkbox', { name: '持ち物チェックリスト' });
  const whole = materials.getByRole('listitem').filter({ hasText: '持ち物チェックリスト' });
  await expect.element(check).toHaveAccessibleDescription('必要な書類を一覧にしています。');
  await expect.element(whole.getByRole('heading')).not.toBeInTheDocument();
  await expect.element(whole).toHaveStyle({ borderRadius: '16px' });
  await whole.click({ position: { x: 80, y: 8 } });
  await expect.element(check).toBeChecked();
  await expect.element(whole).toHaveStyle({ backgroundColor: 'rgb(232, 241, 254)' });
  await expect.element(view.getByRole('status')).toHaveTextContent('印刷対象：1件');
  await expect.element(check).toHaveFocus();
  await userEvent.keyboard('{Space}');
  await expect.element(check).not.toBeChecked();
  await expect.element(view.getByRole('status')).toHaveTextContent('印刷対象：0件');

  const disabled = materials.getByRole('checkbox', { name: '窓口案内図' });
  await expect.element(disabled).toBeDisabled();
  await expect.element(disabled).toHaveAccessibleDescription('改訂中のため選択できません。');
  const disabledRow = materials.getByRole('listitem').filter({ hasText: '窓口案内図' });
  await expect.element(disabledRow.getByText('改訂中のため選択できません。')).toBeVisible();
  await disabledRow.click({ position: { x: 80, y: 8 } });
  await expect.element(disabled).not.toBeChecked();

  const inline = materials.getByRole('checkbox', { name: '転入届', exact: true });
  const inlineRow = materials.getByRole('listitem').filter({ hasText: '転入届' });
  const action = inlineRow.getByRole('button', { name: '転入届の詳細を見る' });
  await expect.element(action).toHaveAttribute('type', 'button');
  expect(
    inlineRow.element().querySelector(':scope > :first-child')?.contains(action.element()),
  ).toBe(false);
  expect(inlineRow.element().querySelector('a, [role="button"], label button')).toBeNull();
  await inlineRow.getByText('窓口に提出する様式です。').click();
  await expect.element(inline).not.toBeChecked();
  await inlineRow.getByText('転入届', { exact: true }).click();
  await expect.element(inline).toBeChecked();
  await action.click();
  await expect.element(inlineRow.getByText('A4判・全2ページ')).toBeVisible();
  await expect.element(inline).toBeChecked();
  const rowBounds = inlineRow.element().getBoundingClientRect();
  const controlBounds = inline.element().getBoundingClientRect();
  await inlineRow.click({
    position: {
      x: controlBounds.left - rowBounds.left - 8,
      y: controlBounds.top - rowBounds.top + controlBounds.height / 2,
    },
  });
  await expect.element(inline).not.toBeChecked();
});

test('ResourceListItem keeps metadata and the independent action inside a 320px viewport', async () => {
  const { innerWidth, innerHeight } = window;
  await page.viewport(320, 740);
  try {
    const view = await render(ResourceListExample);
    const action = view.getByRole('button', { name: '転入届の詳細を見る' });
    const title = view.getByText('転入届', { exact: true });
    const identifier = view.getByText('JP202609APPLICATION0001234587120009876543');
    for (const [text, shouldWrap] of [
      [title, false],
      [identifier, true],
    ] as const) {
      const range = document.createRange();
      range.selectNodeContents(text.element());
      const lines = [...range.getClientRects()];
      if (shouldWrap) expect(lines.length).toBeGreaterThan(1);
      else expect(lines).toHaveLength(1);
      expect(lines.every((line) => line.left >= 0 && line.right <= 320)).toBe(true);
    }
    expect(action.element().getBoundingClientRect().right).toBeLessThanOrEqual(320);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
  } finally {
    await page.viewport(innerWidth, innerHeight);
  }
});

test('ResourceListItem preserves native radio grouping, form values and checkbox defaults', async () => {
  const selected = ref<string | null>(null);
  const view = await render(
    defineComponent(
      () => () =>
        h('form', [
          h(ResourceList, null, () => [
            ...['A', 'B'].map((value) =>
              h(ResourceListItem, {
                key: value,
                title: value,
                selection: {
                  id: `choice-${value}`,
                  type: 'radio',
                  name: 'choice',
                  value,
                  required: true,
                },
                modelValue: selected.value,
                'onUpdate:modelValue': (next: string | null) => (selected.value = next),
              }),
            ),
            h(ResourceListItem, {
              title: 'Include checklist',
              selection: { type: 'checkbox', name: 'checklist', defaultChecked: true },
            }),
          ]),
        ]),
    ),
  );
  const form = view.container.querySelector('form');
  if (!form) throw new Error('Expected a form');
  const a = view.getByRole('radio', { name: 'A' });
  const b = view.getByRole('radio', { name: 'B' });
  const checkbox = view.getByRole('checkbox', { name: 'Include checklist' });
  await expect.element(a).toHaveAttribute('id', 'choice-A');
  await expect.element(a).not.toHaveAttribute('aria-describedby');
  await expect.element(checkbox).toBeChecked();
  expect(form.checkValidity()).toBe(false);
  await a.click();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(b).toHaveFocus();
  await expect.element(b).toBeChecked();
  await expect.element(a).not.toBeChecked();
  expect(selected.value).toBe('B');
  expect(form.checkValidity()).toBe(true);
  expect([...new FormData(form)]).toEqual([
    ['choice', 'B'],
    ['checklist', 'on'],
  ]);
  await checkbox.click();
  selected.value = 'A';
  await expect.element(a).toBeChecked();
  await expect.element(checkbox).not.toBeChecked();
  form.reset();
  await expect.element(checkbox).toBeChecked();
});

test('ResourceListItem applies checkbox defaults without overwriting a user selection before reset', async () => {
  const defaultChecked = ref<boolean>();
  const view = await render(
    defineComponent(
      () => () =>
        h('form', [
          h(ResourceList, null, () =>
            h(ResourceListItem, {
              title: 'Include checklist',
              selection: {
                type: 'checkbox',
                name: 'checklist',
                ...(defaultChecked.value === undefined
                  ? {}
                  : { defaultChecked: defaultChecked.value }),
              },
            }),
          ),
        ]),
    ),
  );
  const form = view.container.querySelector('form');
  if (!form) throw new Error('Expected a form');
  const checkbox = view.getByRole('checkbox', { name: 'Include checklist' });
  await expect.element(checkbox).not.toBeChecked();
  await checkbox.click();
  defaultChecked.value = false;
  await expect.element(checkbox).not.toHaveAttribute('checked');
  await expect.element(checkbox).toBeChecked();
  expect([...new FormData(form)]).toEqual([['checklist', 'on']]);
  form.reset();
  await expect.element(checkbox).not.toBeChecked();
  expect([...new FormData(form)]).toEqual([]);

  defaultChecked.value = true;
  await expect.element(checkbox).toHaveAttribute('checked');
  await expect.element(checkbox).toBeChecked();
});

test('ResourceListItem restores controlled selections and form values after rejected changes', async () => {
  const checkboxChanges: boolean[] = [];
  const radioChanges: string[] = [];
  const view = await render(
    defineComponent(
      () => () =>
        h('div', [
          h('form', [
            h(ResourceList, null, () =>
              h(ResourceListItem, {
                title: 'Separate choice',
                selection: { type: 'radio', name: 'choice', value: 'A' },
                modelValue: 'A',
              }),
            ),
          ]),
          h('form', { 'aria-label': 'Resource choices' }, [
            h(ResourceList, null, () => [
              h(ResourceListItem, {
                title: 'Include checklist',
                selection: { type: 'checkbox', name: 'checklist' },
                checked: false,
                'onUpdate:checked': (checked: boolean) => checkboxChanges.push(checked),
              }),
              ...['A', 'B'].map((value) =>
                h(ResourceListItem, {
                  key: value,
                  title: value,
                  selection: { type: 'radio', name: 'choice', value },
                  modelValue: 'A',
                  'onUpdate:modelValue': (next: string) => radioChanges.push(next),
                }),
              ),
            ]),
          ]),
        ]),
    ),
  );
  const choices = view.getByRole('form', { name: 'Resource choices' });
  const form = choices.element();
  if (!(form instanceof HTMLFormElement)) throw new Error('Expected a form');
  const checkbox = choices.getByRole('checkbox', { name: 'Include checklist' });
  const a = choices.getByRole('radio', { name: 'A', exact: true });
  const b = choices.getByRole('radio', { name: 'B' });
  await checkbox.click();
  expect(checkboxChanges).toEqual([true]);
  await expect.element(checkbox).not.toBeChecked();
  expect([...new FormData(form)]).toEqual([['choice', 'A']]);

  await b.click();
  expect(radioChanges).toEqual(['B']);
  await expect.element(b).not.toBeChecked();
  await expect.element(a).toBeChecked();
  await expect.element(view.getByRole('radio', { name: 'Separate choice' })).toBeChecked();
  expect([...new FormData(form)]).toEqual([['choice', 'A']]);
});

test('ResourceListItem keeps component-owned markers ahead of conflicting attrs', async () => {
  const view = await render(
    defineComponent(
      () => () =>
        h(ResourceList, null, () =>
          h(
            ResourceListItem,
            {
              title: 'Include checklist',
              selection: { type: 'checkbox' },
              variant: 'frame',
              interaction: 'inline',
              'data-style': 'list',
              'data-interaction': 'whole',
              'data-state': 'available',
            },
            () => 'Supporting text',
          ),
        ),
    ),
  );
  const item = view.getByRole('listitem');
  await expect.element(item).toHaveAttribute('data-style', 'frame');
  await expect.element(item).toHaveAttribute('data-interaction', 'inline');
  await expect.element(item).toHaveAttribute('data-state', 'available');
  await item.getByText('Supporting text').click();
  await expect.element(item.getByRole('checkbox')).not.toBeChecked();
});

test('ResourceList and ResourceListItem forward attrs and merge caller overrides on their native roots', async () => {
  const targets: (EventTarget | null)[] = [];
  const view = await render(
    defineComponent(
      () => () =>
        h(ResourceList, { 'aria-label': 'Resources', class: ['gap-y-2'], id: 'resources' }, () =>
          h(
            ResourceListItem,
            {
              title: 'Status report',
              headingAs: 'h4',
              variant: 'frame',
              'data-state': 'available',
              class: ['rounded-none', { 'text-left': true }],
              onClick: (event: MouseEvent) => targets.push(event.currentTarget),
            },
            { icon: () => 'Decorative', label: () => 'Available' },
          ),
        ),
    ),
  );
  const list = view.getByRole('list', { name: 'Resources' });
  const item = list.getByRole('listitem');
  const title = item.getByRole('heading', { level: 4, name: 'Status report' });
  await expect.element(list).toHaveAttribute('id', 'resources');
  await expect.element(list).toHaveStyle({ rowGap: '8px' });
  await expect.element(item).toHaveAttribute('data-state', 'available');
  await expect.element(item).toHaveStyle({ borderRadius: '0px', textAlign: 'left' });
  await expect.element(item.getByText('Available')).toBeVisible();
  await expect.element(item.getByText('Decorative')).toHaveAttribute('aria-hidden', 'true');
  expect(item.element().querySelector('a, input, button')).toBeNull();
  await title.click();
  expect(targets).toEqual([item.element()]);
});
