import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import {
  createApp,
  createSSRApp,
  defineComponent,
  h,
  nextTick,
  shallowRef,
  type Component,
} from 'vue';
import { renderToString } from 'vue/server-renderer';
import { render } from 'vitest-browser-vue';
import { InputText } from '@dads-ui/vue/input-text';
import { SearchBox } from '@dads-ui/vue/search-box';
import { Textarea } from '@dads-ui/vue/textarea';

// SearchBox renders its own form; the others need one around them.
const fields: { name: string; component: Component; ownForm?: boolean }[] = [
  { name: 'InputText', component: InputText },
  { name: 'Textarea', component: Textarea },
  { name: 'SearchBox', component: SearchBox, ownForm: true },
];

function mount(
  { component, ownForm }: (typeof fields)[number],
  props: () => Record<string, unknown>,
) {
  const field = () => h(component, { label: 'Name', ...props() });
  return defineComponent(() => () => (ownForm ? field() : h('form', [field()])));
}

function control(container: Element) {
  const element = container.querySelector('input, textarea');
  if (!(element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement)) {
    throw new Error('Expected a text control');
  }
  if (!element.form) throw new Error('Expected a form owner');
  return { element, form: element.form };
}

const afterReset = () => new Promise((resolve) => setTimeout(resolve, 0));

for (const field of fields) {
  test(`${field.name}: v-model follows typing and the owner, and a form reset clears field and owner to the native default`, async () => {
    const model = shallowRef('初期値');
    const view = await render(
      mount(field, () => ({
        modelValue: model.value,
        'onUpdate:modelValue': (value: string) => (model.value = value),
      })),
    );
    const { element, form } = control(view.container);
    expect(element.value).toBe('初期値');

    await userEvent.fill(element, '山田');
    expect(model.value).toBe('山田');

    model.value = '親から設定';
    await nextTick();
    expect(element.value).toBe('親から設定');

    form.reset();
    await afterReset();
    await nextTick();
    // Only the server writes a value attribute for a controlled field, so reset clears it.
    expect(model.value).toBe('');
    expect(element.value).toBe('');
  });

  test(`${field.name}: v-model.trim emits trimmed text and trims the field on change`, async () => {
    const model = shallowRef('');
    const view = await render(
      mount(field, () => ({
        modelValue: model.value,
        modelModifiers: { trim: true },
        'onUpdate:modelValue': (value: string) => (model.value = value),
      })),
    );
    const { element } = control(view.container);
    await userEvent.fill(element, '  山田  ');
    expect(model.value).toBe('山田');
    element.dispatchEvent(new Event('change'));
    await nextTick();
    expect(element.value).toBe('山田');
  });

  test(`${field.name}: an IME composition updates the model once, when it ends`, async () => {
    const updates: string[] = [];
    const model = shallowRef('');
    const view = await render(
      mount(field, () => ({
        modelValue: model.value,
        'onUpdate:modelValue': (value: string) => {
          updates.push(value);
          model.value = value;
        },
      })),
    );
    const { element } = control(view.container);
    element.dispatchEvent(new CompositionEvent('compositionstart'));
    element.value = 'やまだ';
    element.dispatchEvent(new InputEvent('input', { isComposing: true }));
    element.value = '山田';
    element.dispatchEvent(new InputEvent('input', { isComposing: true }));
    expect(updates).toEqual([]);
    element.dispatchEvent(new CompositionEvent('compositionend'));
    await nextTick();
    expect(updates).toEqual(['山田']);
    expect(element.value).toBe('山田');
  });

  test(`${field.name}: without v-model the field is native, and a listener still observes edits`, async () => {
    const updates: string[] = [];
    const view = await render(
      mount(field, () => ({
        defaultValue: '京都',
        'onUpdate:modelValue': (value: string) => updates.push(value),
      })),
    );
    const { element, form } = control(view.container);
    expect(element.defaultValue).toBe('京都');
    expect(element.value).toBe('京都');
    await userEvent.fill(element, '東京');
    expect(updates.at(-1)).toBe('東京');
    form.reset();
    await afterReset();
    expect(element.value).toBe('京都');
  });

  test(`${field.name}: server HTML carries the value and hydrates without warnings`, async () => {
    const model = shallowRef('サーバー');
    const app = () =>
      createSSRApp(
        mount(field, () => ({
          modelValue: model.value,
          'onUpdate:modelValue': (value: string) => (model.value = value),
        })),
      );
    const html = await renderToString(app());
    expect(html).toContain('サーバー');
    const host = document.createElement('div');
    host.innerHTML = html;
    document.body.append(host);
    const warnings: unknown[] = [];
    const warn = vi.spyOn(console, 'warn').mockImplementation((...args) => warnings.push(args));
    const error = vi.spyOn(console, 'error').mockImplementation((...args) => warnings.push(args));
    try {
      app().mount(host);
      const { element } = control(host);
      expect(element.value).toBe('サーバー');
      await userEvent.fill(element, 'クライアント');
      expect(model.value).toBe('クライアント');
      expect(warnings).toEqual([]);
    } finally {
      warn.mockRestore();
      error.mockRestore();
      host.remove();
    }
  });
}

test('an aria-disabled InputText or Textarea stays focusable but read-only', async () => {
  for (const component of [InputText, Textarea]) {
    const view = await render(component, { props: { label: 'Name', ariaDisabled: 'true' } });
    const element = view.container.querySelector('input, textarea');
    if (!(element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement)) {
      throw new Error('Expected a text control');
    }
    expect(element.readOnly).toBe(true);
    expect(element.disabled).toBe(false);
    await view.unmount();
  }
});

test('Textarea counts characters as the user types and reports going over the limit', async () => {
  const model = shallowRef('');
  const view = await render(
    defineComponent(
      () => () =>
        h('form', [
          h(Textarea, {
            label: 'Note',
            characterLimit: 3,
            modelValue: model.value,
            'onUpdate:modelValue': (value: string) => (model.value = value),
          }),
        ]),
    ),
  );
  const { element } = control(view.container);
  await userEvent.fill(element, 'abcd');
  await expect.element(view.getByText('4 / 3', { exact: false })).toBeVisible();
  expect(element.validity.customError).toBe(true);
  await userEvent.fill(element, 'ab');
  await expect.element(view.getByText('2 / 3', { exact: false })).toBeVisible();
  expect(element.validity.valid).toBe(true);
});

test('InputText v-model.trim keeps a focused draft inside a shadow root', async () => {
  const host = document.createElement('div');
  document.body.append(host);
  const container = document.createElement('div');
  host.attachShadow({ mode: 'open' }).append(container);
  const model = shallowRef('');
  const app = createApp(() =>
    h(InputText, {
      label: 'Name',
      modelValue: model.value,
      modelModifiers: { trim: true },
      'onUpdate:modelValue': (value: string) => (model.value = value),
    }),
  );
  app.mount(container);
  try {
    const input = container.querySelector('input');
    if (!input) throw new Error('Expected an input');
    input.focus();
    await userEvent.keyboard('山田 ');
    await nextTick();
    await nextTick();
    expect(model.value).toBe('山田');
    // Trimming the focused field would drop the space the user is about to type past.
    expect(input.value).toBe('山田 ');
  } finally {
    app.unmount();
    host.remove();
  }
});

test('a v-model.trim Textarea counts the trimmed text once change trims the field', async () => {
  const model = shallowRef('');
  const view = await render(
    defineComponent(
      () => () =>
        h('form', [
          h(Textarea, {
            label: 'Note',
            characterLimit: 10,
            modelValue: model.value,
            modelModifiers: { trim: true },
            'onUpdate:modelValue': (value: string) => (model.value = value),
          }),
        ]),
    ),
  );
  const { element } = control(view.container);
  element.focus();
  await userEvent.keyboard('ab  ');
  await expect.element(view.getByText('4 / 10', { exact: false })).toBeVisible();
  element.blur();
  await expect.poll(() => element.value).toBe('ab');
  await expect.element(view.getByText('2 / 10', { exact: false })).toBeVisible();
});

test('a text field hydrated inside an iframe updates its model from the frame’s own nodes', async () => {
  const frame = document.createElement('iframe');
  document.body.append(frame);
  const doc = frame.contentDocument;
  if (!doc) throw new Error('Expected a frame document');
  const model = shallowRef('');
  const root = () =>
    h(InputText, {
      label: 'Name',
      modelValue: model.value,
      'onUpdate:modelValue': (value: string) => (model.value = value),
    });
  const container = doc.body.appendChild(doc.createElement('div'));
  // Parsed by the frame, so the nodes belong to the frame's HTMLInputElement, not this window's.
  container.innerHTML = await renderToString(createSSRApp(root));
  const app = createSSRApp(root);
  app.mount(container);
  try {
    const input = container.querySelector('input');
    if (!input) throw new Error('Expected an input');
    expect(input instanceof HTMLInputElement).toBe(false);
    input.value = '山田';
    input.dispatchEvent(new (doc.defaultView?.Event ?? Event)('input', { bubbles: true }));
    await nextTick();
    expect(model.value).toBe('山田');
  } finally {
    app.unmount();
    frame.remove();
  }
});

test('text typed before hydration is offered to the model owner, who may decline it', async () => {
  for (const accept of [true, false]) {
    const model = shallowRef('山田');
    const root = () =>
      h(InputText, {
        label: 'Name',
        modelValue: model.value,
        'onUpdate:modelValue': (value: string) => {
          if (accept) model.value = value;
        },
      });
    const container = document.body.appendChild(document.createElement('div'));
    container.innerHTML = await renderToString(createSSRApp(root));
    const input = container.querySelector('input');
    if (!input) throw new Error('Expected an input');
    input.value = '山田太郎';
    const app = createSSRApp(root);
    app.mount(container);
    try {
      await nextTick();
      await nextTick();
      expect(model.value).toBe(accept ? '山田太郎' : '山田');
      expect(input.value).toBe(accept ? '山田太郎' : '山田');
    } finally {
      app.unmount();
      container.remove();
    }
  }
});

test('a Textarea counter error cleared inside a disabled fieldset is gone once it is enabled', async () => {
  const model = shallowRef('abcd');
  const disabled = shallowRef(false);
  const view = await render(
    defineComponent(
      () => () =>
        h('form', [
          h('fieldset', { disabled: disabled.value }, [
            h(Textarea, {
              label: 'Note',
              characterLimit: 3,
              modelValue: model.value,
              'onUpdate:modelValue': (value: string) => (model.value = value),
            }),
          ]),
        ]),
    ),
  );
  const { element } = control(view.container);
  await expect.poll(() => element.validity.customError).toBe(true);
  disabled.value = true;
  await nextTick();
  model.value = 'ab';
  await nextTick();
  disabled.value = false;
  await nextTick();
  await expect.poll(() => element.validity.valid).toBe(true);
});
