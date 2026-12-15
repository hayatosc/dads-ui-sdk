import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { createSSRApp, defineComponent, h, nextTick, shallowRef } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { render } from 'vitest-browser-vue';
import { Select } from '@dads-ui/vue/select';
import { fieldName } from './field-name';

const offices = () => [
  h('option', { value: '' }, '選択してください'),
  h('option', 'Online'),
  h('option', 'Counter'),
];

function parts(view: Awaited<ReturnType<typeof render>>, name: string) {
  const field = view.getByRole('combobox', { name: fieldName(name) });
  const select = field.element();
  if (!(select instanceof HTMLSelectElement) || !select.form) throw new Error('Expected a form');
  return { field, select, form: select.form };
}

const afterReset = () => new Promise((resolve) => setTimeout(resolve, 0));

test('v-model follows the user and the owner, and a form reset restores the default to both', async () => {
  const office = shallowRef('Counter');
  const Form = defineComponent(
    () => () =>
      h('form', [
        h(
          Select<string>,
          {
            label: 'Office',
            name: 'office',
            modelValue: office.value,
            'onUpdate:modelValue': (value: string) => (office.value = value),
          },
          { default: () => [h('option', 'Online'), h('option', { selected: true }, 'Counter')] },
        ),
      ]),
  );
  const view = await render(Form);
  const { field, select, form } = parts(view, 'Office');
  await expect.element(field).toHaveValue('Counter');

  select.focus();
  await userEvent.keyboard('{ArrowUp}');
  await expect.element(field).toHaveValue('Online');
  expect(office.value).toBe('Online');
  expect(new FormData(form).get('office')).toBe('Online');

  office.value = 'Counter';
  await nextTick();
  await expect.element(field).toHaveValue('Counter');

  office.value = 'Online';
  await nextTick();
  form.reset();
  await afterReset();
  await expect.element(field).toHaveValue('Counter');
  expect(office.value).toBe('Counter');
});

test('v-model.number emits numbers, and an undefined model selects the empty prompt', async () => {
  const count = shallowRef<number>();
  const view = await render(
    defineComponent(
      () => () =>
        h('form', [
          h(
            Select<number>,
            {
              label: 'Count',
              modelValue: count.value,
              modelModifiers: { number: true },
              'onUpdate:modelValue': (value: number) => (count.value = value),
            },
            {
              default: () => [h('option', { value: '' }, '-'), h('option', '1'), h('option', '2')],
            },
          ),
        ]),
    ),
  );
  const { field, select } = parts(view, 'Count');
  await expect.element(field).toHaveValue('');
  select.focus();
  await userEvent.keyboard('{ArrowDown}');
  expect(count.value).toBe(1);
  await expect.element(field).toHaveValue('1');
});

test('without a model, defaultValue sets the initial choice and a form reset returns to it', async () => {
  const view = await render(
    defineComponent(
      () => () =>
        h('form', [
          h(Select<string>, { label: 'Office', defaultValue: 'Counter' }, { default: offices }),
        ]),
    ),
  );
  const { field, select, form } = parts(view, 'Office');
  await expect.element(field).toHaveValue('Counter');
  select.focus();
  await userEvent.keyboard('{ArrowUp}');
  await expect.element(field).toHaveValue('Online');
  form.reset();
  await afterReset();
  await expect.element(field).toHaveValue('Counter');
});

test('an aria-disabled select stays focusable but keeps its value; a disabled one is not submitted', async () => {
  const view = await render(
    defineComponent(
      () => () =>
        h('form', [
          h(
            Select<string>,
            { label: 'Office', ariaDisabled: true, name: 'a' },
            { default: offices },
          ),
          h(Select<string>, { label: 'Branch', disabled: true, name: 'b' }, { default: offices }),
        ]),
    ),
  );
  const office = parts(view, 'Office');
  const branch = parts(view, 'Branch');
  await userEvent.tab();
  await expect.element(office.field).toHaveFocus();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(office.field).toHaveValue('');
  await expect.element(branch.field).toBeDisabled();
  expect(new FormData(office.form).has('b')).toBe(false);
});

test('server HTML selects the model, or the default value without a model', async () => {
  const html = await renderToString(
    createSSRApp(() =>
      h('form', [
        h(
          Select<string>,
          { label: 'Office', modelValue: 'Counter', 'onUpdate:modelValue': () => {} },
          { default: offices },
        ),
        h(Select<string>, { label: 'Branch', defaultValue: 'Online' }, { default: offices }),
      ]),
    ),
  );
  expect(html.match(/<option[^>]*selected[^>]*>([^<]+)</g)).toEqual([
    expect.stringContaining('Counter'),
    expect.stringContaining('Online'),
  ]);
});

test('a listener without modelValue observes edits and resets but leaves the choice to the browser', async () => {
  const updates: string[] = [];
  const view = await render(
    defineComponent(
      () => () =>
        h('form', [
          h(
            Select<string>,
            {
              label: 'Office',
              defaultValue: 'Counter',
              'onUpdate:modelValue': (value: string) => updates.push(value),
            },
            { default: offices },
          ),
        ]),
    ),
  );
  const { field, select, form } = parts(view, 'Office');
  await expect.element(field).toHaveValue('Counter');
  select.focus();
  await userEvent.keyboard('{ArrowUp}');
  await expect.element(field).toHaveValue('Online');
  form.reset();
  await afterReset();
  await expect.element(field).toHaveValue('Counter');
  expect(updates).toEqual(['Online', 'Counter']);
});

test('server HTML hydrates without mismatches and the hydrated select updates its owner', async () => {
  const office = shallowRef('Counter');
  const app = () =>
    createSSRApp(() =>
      h('form', [
        h(
          Select<string>,
          {
            label: 'Office',
            modelValue: office.value,
            'onUpdate:modelValue': (value: string) => (office.value = value),
          },
          { default: offices },
        ),
      ]),
    );
  const host = document.createElement('div');
  host.innerHTML = await renderToString(app());
  document.body.append(host);
  const warnings: unknown[] = [];
  const warn = vi.spyOn(console, 'warn').mockImplementation((...args) => warnings.push(args));
  const error = vi.spyOn(console, 'error').mockImplementation((...args) => warnings.push(args));
  try {
    app().mount(host);
    const select = host.querySelector('select');
    if (!select) throw new Error('Expected a select');
    expect(select.value).toBe('Counter');
    select.focus();
    await userEvent.keyboard('{ArrowUp}');
    expect(office.value).toBe('Online');
    expect(warnings).toEqual([]);
  } finally {
    warn.mockRestore();
    error.mockRestore();
    host.remove();
  }
});

test('a canceled form reset changes nothing and reports nothing', async () => {
  const updates: string[] = [];
  const view = await render(
    defineComponent(
      () => () =>
        h('form', { onReset: (event: Event) => event.preventDefault() }, [
          h(
            Select<string>,
            {
              label: 'Office',
              defaultValue: 'Counter',
              'onUpdate:modelValue': (value: string) => updates.push(value),
            },
            { default: offices },
          ),
        ]),
    ),
  );
  const { field, select, form } = parts(view, 'Office');
  select.focus();
  await userEvent.keyboard('{ArrowUp}');
  form.reset();
  await afterReset();
  await expect.element(field).toHaveValue('Online');
  expect(updates).toEqual(['Online']);
});

test('a parent that starts passing modelValue takes control of the select', async () => {
  const bound = shallowRef(false);
  const view = await render(
    defineComponent(
      () => () =>
        h('form', [
          h(
            Select<string>,
            {
              label: 'Office',
              defaultValue: 'Online',
              ...(bound.value && { modelValue: 'Counter' }),
            },
            { default: offices },
          ),
        ]),
    ),
  );
  const { field } = parts(view, 'Office');
  await expect.element(field).toHaveValue('Online');
  bound.value = true;
  await nextTick();
  await expect.element(field).toHaveValue('Counter');
});

test('a controlled select shows no option when the model matches none, as native v-model does', async () => {
  const office = shallowRef('Online');
  const view = await render(
    defineComponent(
      () => () =>
        h('form', [
          h(
            Select<string>,
            {
              label: 'Office',
              modelValue: office.value,
              'onUpdate:modelValue': (value: string) => (office.value = value),
            },
            { default: () => [h('option', 'Online'), h('option', 'Counter')] },
          ),
        ]),
    ),
  );
  const { select } = parts(view, 'Office');
  await expect.poll(() => select.value).toBe('Online');
  office.value = 'Closed';
  await nextTick();
  await expect.poll(() => select.selectedIndex).toBe(-1);
});

test('v-model.number keeps an option whose text differs from the number selected', async () => {
  const count = shallowRef<number>();
  const view = await render(
    defineComponent(
      () => () =>
        h('form', [
          h(
            Select<number>,
            {
              label: 'Count',
              modelValue: count.value,
              modelModifiers: { number: true },
              'onUpdate:modelValue': (value: number) => (count.value = value),
            },
            {
              default: () => [
                h('option', { value: '' }, '-'),
                h('option', { value: '01' }, 'one'),
                h('option', { value: '02' }, 'two'),
              ],
            },
          ),
        ]),
    ),
  );
  const { select } = parts(view, 'Count');
  select.focus();
  await userEvent.keyboard('{ArrowDown}{ArrowDown}');
  expect(count.value).toBe(2);
  await nextTick();
  await expect.poll(() => select.value).toBe('02');
});

test('an owner that declines a reset gets its own value back on the screen', async () => {
  const office = shallowRef('Counter');
  let locked = false;
  const view = await render(
    defineComponent(
      () => () =>
        h('form', [
          h(
            Select<string>,
            {
              label: 'Office',
              name: 'office',
              modelValue: office.value,
              'onUpdate:modelValue': (value: string) => {
                if (!locked) office.value = value;
              },
            },
            { default: () => [h('option', 'Online'), h('option', 'Counter')] },
          ),
        ]),
    ),
  );
  const { select, form } = parts(view, 'Office');
  office.value = 'Online';
  await nextTick();
  await expect.poll(() => select.value).toBe('Online');
  locked = true;
  form.reset();
  await afterReset();
  await nextTick();
  expect(office.value).toBe('Online');
  await expect.poll(() => select.value).toBe('Online');
});

test('options that arrive after mount get the default and follow the model', async () => {
  const loaded = shallowRef<string[]>([]);
  const office = shallowRef('Counter');
  const view = await render(
    defineComponent(
      () => () =>
        h('form', [
          h(Select<string>, { label: 'Office', name: 'office', defaultValue: 'Counter' }, () => [
            h('option', { value: '' }, '選択してください'),
            ...loaded.value.map((name) => h('option', name)),
          ]),
          h(
            Select<string>,
            {
              label: 'Desk',
              modelValue: office.value,
              'onUpdate:modelValue': (value: string) => (office.value = value),
            },
            () => loaded.value.map((name) => h('option', name)),
          ),
        ]),
    ),
  );
  const { select, form } = parts(view, 'Office');
  const desk = parts(view, 'Desk').select;
  loaded.value = ['Online', 'Counter'];
  await nextTick();
  await expect.poll(() => select.value).toBe('Counter');
  await expect.poll(() => desk.value).toBe('Counter');
  select.value = 'Online';
  form.reset();
  await afterReset();
  expect(select.value).toBe('Counter');
});
