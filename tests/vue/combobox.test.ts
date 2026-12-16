import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { defineComponent, h, shallowRef } from 'vue';
import { render } from 'vitest-browser-vue';
import { Combobox } from '@dads-ui/vue/combobox';

const offices = ['東京窓口', '大阪窓口', '福岡窓口'];

function form(container: Element) {
  const element = container.querySelector('form');
  if (!element) throw new Error('Expected a form');
  return element;
}

test('selection v-model accepts only options, submits by name and restores trigger focus', async () => {
  const office = shallowRef<string | null>(null);
  const view = await render(
    defineComponent(
      () => () =>
        h('form', [
          h(Combobox, {
            mode: 'selection',
            label: '受付窓口',
            name: 'office',
            options: offices,
            modelValue: office.value,
            'onUpdate:modelValue': (value: string | null) => (office.value = value),
          }),
        ]),
    ),
  );
  const trigger = view.getByRole('button', { name: /^受付窓口 / });
  await expect.element(trigger).toHaveAccessibleName('受付窓口 選択してください');
  await userEvent.tab();
  await userEvent.keyboard('{Enter}');
  const search = view.getByRole('combobox', { name: '受付窓口の候補を検索' });
  await expect.element(search).toHaveFocus();
  await search.fill('大阪');
  await userEvent.keyboard('{ArrowDown}');
  await userEvent.keyboard('{Enter}');
  await expect.element(trigger).toHaveAccessibleName('受付窓口 大阪窓口');
  await expect.element(trigger).toHaveFocus();
  expect(office.value).toBe('大阪窓口');
  await expect.poll(() => new FormData(form(view.container)).get('office')).toBe('大阪窓口');

  office.value = 'Unlisted';
  await expect.poll(() => office.value).toBe(null);
  await expect.element(trigger).toHaveAccessibleName('受付窓口 選択してください');
});

test('uncontrolled selection ignores an unlisted default and resets to an available one', async () => {
  for (const [defaultValue, expected] of [
    ['Unlisted', '選択してください'],
    ['東京窓口', '東京窓口'],
  ] as const) {
    const view = await render(
      defineComponent(
        () => () =>
          h('form', [
            h(Combobox, {
              mode: 'selection',
              label: '受付窓口',
              name: 'office',
              options: offices,
              defaultValue,
            }),
          ]),
      ),
    );
    const trigger = view.getByRole('button', { name: /^受付窓口 / });
    await expect.element(trigger).toHaveAccessibleName(`受付窓口 ${expected}`);
    await trigger.click();
    await view.getByRole('option', { name: '福岡窓口' }).click();
    await expect.element(trigger).toHaveAccessibleName('受付窓口 福岡窓口');
    form(view.container).reset();
    await expect.element(trigger).toHaveAccessibleName(`受付窓口 ${expected}`);
    await view.unmount();
  }
});

test('suggestion submits unlisted text through v-model and resets to its default', async () => {
  const topic = shallowRef<string | null>(null);
  const view = await render(
    defineComponent(
      () => () =>
        h('form', [
          h(Combobox, {
            mode: 'suggestion',
            label: '相談内容',
            name: 'topic',
            options: ['子育て支援', '介護支援', '住まい'],
            defaultValue: '住まい',
            modelValue: topic.value,
            'onUpdate:modelValue': (value: string | null) => (topic.value = value),
          }),
        ]),
    ),
  );
  const input = view.getByRole('combobox', { name: '相談内容', exact: true });
  await input.fill('支援');
  await expect.poll(() => view.getByRole('option').elements().length).toBe(2);
  await view.getByRole('option', { name: '子育て支援' }).click();
  await expect.element(input).toHaveValue('子育て支援');
  expect(topic.value).toBe('子育て支援');
  // Like the React adapter, typed text is committed to the model by Enter, not per keystroke.
  await input.fill('登校について');
  await expect.poll(() => new FormData(form(view.container)).get('topic')).toBe('登校について');
  await userEvent.keyboard('{Enter}');
  await expect.poll(() => topic.value).toBe('登校について');
  form(view.container).reset();
  await expect.element(input).toHaveValue('住まい');
});

test('a disabled combobox is not submitted and cannot open', async () => {
  for (const mode of ['selection', 'suggestion'] as const) {
    const view = await render(
      defineComponent(
        () => () =>
          h('form', [
            h(Combobox, {
              mode,
              label: 'Choice',
              name: 'choice',
              options: ['A'],
              defaultValue: 'A',
              disabled: true,
            }),
          ]),
      ),
    );
    const control =
      mode === 'selection'
        ? view.getByRole('button', { name: /^Choice / })
        : view.getByRole('combobox');
    await expect.element(control).toBeDisabled();
    expect([...new FormData(form(view.container))]).toEqual([]);
    await view.unmount();
  }
});
