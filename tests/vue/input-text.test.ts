import { expect, expectTypeOf, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { createApp, createSSRApp, h, nextTick, shallowRef, vModelText, withDirectives } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { render } from 'vitest-browser-vue';
import { InputText } from '@dads-ui/vue/input-text';
import Example from '../../apps/docs/src/examples/vue/input-text.vue';
import InputTextExternalForm from './InputTextExternalForm.vue';
import InputTextForm from './InputTextForm.vue';
import { fieldName } from './field-name';

function nativeInput(element: Element) {
  if (!(element instanceof HTMLInputElement)) throw new Error('Expected a native input');
  return element;
}

async function pasteText(text: string) {
  await navigator.clipboard.writeText(text);
  const modifier = navigator.platform.startsWith('Mac') ? 'Meta' : 'Control';
  await userEvent.keyboard(`{${modifier}>}v{/${modifier}}`);
}

test('InputText forwards native attrs and labels the generated or caller-supplied ID', async () => {
  const targets: (EventTarget | null)[] = [];
  const view = await render(InputText, {
    props: {
      label: 'Email',
      type: 'email',
      required: true,
      supportText: 'Use your work address.',
      errorText: 'Enter a valid address.',
      class: ['rounded-none'],
    },
    attrs: {
      name: 'reply-to',
      autocomplete: 'email',
      inputmode: 'email',
      'aria-describedby': 'context',
      'aria-invalid': false,
      'data-purpose': 'application',
      onFocus: (event: FocusEvent) => targets.push(event.currentTarget),
    },
    slots: { label: () => h('strong', 'Work email') },
  });
  const field = view.getByRole('textbox', { name: fieldName('Work email') });
  await expect.element(field).toHaveAccessibleName('Work email ※必須');
  const input = nativeInput(field.element());
  const generatedId = input.id;
  expect(generatedId).not.toBe('');
  const label = view.getByText('Work email', { exact: true });
  expect(label.element().tagName).toBe('STRONG');
  const labelElement = input.labels?.[0];
  expect(labelElement?.contains(label.element())).toBe(true);
  expect(labelElement?.htmlFor).toBe(generatedId);
  await label.click();
  await expect.element(field).toHaveFocus();
  expect(targets).toEqual([input]);
  for (const [name, value] of Object.entries({
    name: 'reply-to',
    type: 'email',
    autocomplete: 'email',
    inputmode: 'email',
    'data-purpose': 'application',
    'aria-describedby': `${generatedId}-error ${generatedId}-support context`,
    'aria-invalid': 'true',
  })) {
    await expect.element(field).toHaveAttribute(name, value);
  }
  expect(input.required).toBe(true);
  await expect.element(view.getByText('※必須', { exact: true })).toBeVisible();
  await expect
    .element(field)
    .toHaveAccessibleDescription('Enter a valid address. Use your work address.');
  await expect.element(field).toHaveStyle({ height: '56px', borderRadius: '0px' });
  await expect
    .element(view.getByText('Use your work address.'))
    .toHaveAttribute('id', `${generatedId}-support`);
  await expect
    .element(view.getByText('Enter a valid address.'))
    .toHaveAttribute('id', `${generatedId}-error`);

  await view.rerender({ id: 'work-email', errorText: '', blockSize: 'sm' });
  expect(labelElement?.htmlFor).toBe('work-email');
  await expect.element(field).toHaveAttribute('id', 'work-email');
  await expect.element(field).toHaveAttribute('aria-describedby', 'work-email-support context');
  await expect.element(field).toHaveAttribute('aria-invalid', 'false');
  await expect.element(field).toHaveStyle({ height: '40px' });
  await expect.element(view.getByText('Enter a valid address.')).not.toBeInTheDocument();
});

test('InputText server-renders the controlled text and the native uncontrolled default', async () => {
  const html = await renderToString(
    createSSRApp(() =>
      h('div', [
        h(InputText, {
          label: 'Controlled',
          name: 'controlled',
          modelValue: 'Owner',
          defaultValue: 'Ignored',
        }),
        h(InputText, { label: 'Unbound', name: 'unbound', defaultValue: 'Native default' }),
        h(InputText, {
          label: 'Observed',
          name: 'observed',
          defaultValue: 'Observed default',
          'onUpdate:modelValue': () => {},
        }),
      ]),
    ),
  );
  const page = new DOMParser().parseFromString(html, 'text/html');
  expect(
    [...page.querySelectorAll('input')].map((input) => [input.name, input.defaultValue]),
  ).toEqual([
    ['controlled', 'Owner'],
    ['unbound', 'Native default'],
    ['observed', 'Observed default'],
  ]);
});

test.each([
  { owner: 'accepts', trim: false, proposal: ' Edited ', live: ' Edited ', modelAfter: ' Edited ' },
  { owner: 'accepts', trim: true, proposal: 'Edited', live: ' Edited ', modelAfter: 'Edited' },
  { owner: 'declines', trim: true, proposal: 'Edited', live: 'Owner', modelAfter: 'Owner' },
  { owner: 'transforms', trim: true, proposal: 'Edited', live: 'EDITED', modelAfter: 'EDITED' },
])(
  'InputText offers a pre-hydration edit to an owner that $owner it (trim: $trim)',
  async ({ owner, trim, proposal, live, modelAfter }) => {
    const model = shallowRef('Owner');
    const proposals: string[] = [];
    const component = () =>
      h('form', [
        h(InputText, {
          label: 'Name',
          name: 'name',
          modelValue: model.value,
          ...(trim ? { modelModifiers: { trim } } : {}),
          'onUpdate:modelValue': (value: string) => {
            proposals.push(value);
            if (owner === 'accepts') model.value = value;
            if (owner === 'transforms') model.value = value.toUpperCase();
          },
        }),
      ]);
    const container = document.createElement('div');
    container.innerHTML = await renderToString(createSSRApp(component));
    document.body.append(container);
    const app = createSSRApp(component);
    let mounted = false;
    try {
      const input = container.querySelector('input');
      if (!input?.form) throw new Error('Expected a server-rendered input with a form');
      const form = input.form;
      expect(input.defaultValue).toBe('Owner');
      input.focus();
      input.select();
      await userEvent.keyboard(' Edited ');
      expect(new FormData(form).get('name')).toBe(' Edited ');
      expect(proposals).toEqual([]);

      app.mount(container);
      mounted = true;
      await nextTick();
      expect(container.querySelector('input')).toBe(input);
      expect(document.activeElement).toBe(input);
      expect({
        proposals,
        model: model.value,
        live: input.value,
        default: input.defaultValue,
        submitted: new FormData(form).get('name'),
      }).toEqual({
        proposals: [proposal],
        model: modelAfter,
        live,
        default: 'Owner',
        submitted: live,
      });
      if (trim && owner === 'accepts') {
        input.blur();
        await nextTick();
        expect(new FormData(form).get('name')).toBe('Edited');
        expect(proposals).toEqual(['Edited']);
      }
    } finally {
      if (mounted) app.unmount();
      container.remove();
    }
  },
);

test.each(['hydration', 'initial CSR'])(
  'InputText preserves the native reset source during %s',
  async (mount) => {
    const model = shallowRef('Owner');
    const proposals: string[] = [];
    const component = () =>
      h('form', [
        h(InputText, {
          label: 'Controlled',
          name: 'controlled',
          modelValue: model.value,
          defaultValue: 'Ignored',
          'onUpdate:modelValue': (value: string) => {
            proposals.push(value);
            model.value = value;
          },
        }),
        h(InputText, { label: 'Unbound', name: 'unbound', defaultValue: 'Native default' }),
      ]);
    const container = document.createElement('div');
    const hydrate = mount === 'hydration';
    if (hydrate) container.innerHTML = await renderToString(createSSRApp(component));
    const serverInput = container.querySelector('input');
    // A pristine server control must not propose its text even if the initial client owner differs.
    if (hydrate) model.value = 'Client owner';
    document.body.append(container);
    const app = hydrate ? createSSRApp(component) : createApp(component);
    app.mount(container);
    try {
      await nextTick();
      const controlled = container.querySelector('input[name="controlled"]');
      const unbound = container.querySelector('input[name="unbound"]');
      if (
        !(controlled instanceof HTMLInputElement) ||
        !controlled.form ||
        !(unbound instanceof HTMLInputElement)
      ) {
        throw new Error('Expected native fields with a form');
      }
      if (hydrate) expect(controlled).toBe(serverInput);
      const form = controlled.form;
      const resetValue = hydrate ? 'Owner' : '';
      const defaults = () => [controlled.defaultValue, unbound.defaultValue];
      const submitted = () => Object.fromEntries(new FormData(form));
      expect({ defaults: defaults(), proposals, submitted: submitted() }).toEqual({
        defaults: [resetValue, 'Native default'],
        proposals: [],
        submitted: { controlled: model.value, unbound: 'Native default' },
      });

      controlled.value = 'Edited';
      controlled.dispatchEvent(new InputEvent('input', { bubbles: true }));
      unbound.value = 'Unbound edit';
      await nextTick();
      expect(proposals).toEqual(['Edited']);
      expect(defaults()).toEqual([resetValue, 'Native default']);
      expect(submitted()).toEqual({ controlled: 'Edited', unbound: 'Unbound edit' });

      const settled = afterNativeReset(form);
      form.reset();
      expect(submitted()).toEqual({ controlled: resetValue, unbound: 'Native default' });
      await settled;
      expect(proposals).toEqual(['Edited', resetValue]);
      expect(model.value).toBe(resetValue);
      expect(submitted()).toEqual({ controlled: resetValue, unbound: 'Native default' });
    } finally {
      app.unmount();
      container.remove();
    }
  },
);

test('InputText requires a textual label fallback and uses it as the accessible name', async () => {
  expectTypeOf<Pick<InstanceType<typeof InputText>['$props'], 'label'>>().toExtend<{
    label: string;
  }>();
  const view = await render(InputText, {
    props: { label: 'Location', required: true, readonly: true },
  });
  const field = view.getByRole('textbox');
  await expect.element(field).toHaveAccessibleName('Location ※必須 編集不可');
  await expect.element(view.getByText('※必須', { exact: true })).toBeVisible();
  await expect.element(view.getByText('編集不可', { exact: true })).toBeVisible();
  expect(nativeInput(field.element()).readOnly).toBe(true);
});

test('InputText applies modelValue and later prop-only updates without v-model', async () => {
  const view = await render(InputText, {
    props: { label: 'Name', modelValue: 'Ada', defaultValue: 'Fallback' },
  });
  const field = view.getByRole('textbox', { name: 'Name' });
  const input = nativeInput(field.element());
  await expect.element(field).toHaveValue('Ada');
  await field.click();
  await view.rerender({ modelValue: 'Grace' });
  await expect.element(field).toHaveValue('Grace');
  await expect.element(field).toHaveFocus();
  expect(field.element()).toBe(input);
  await view.rerender({ modelValue: '' });
  await expect.element(field).toHaveValue('');
});

test.each([
  { owner: 'fixed prop', afterTyping: 'OWNER', afterInsert: 'OWNER', valid: true },
  { owner: 'declines', afterTyping: 'OWNER', afterInsert: 'OWNER', valid: true },
  { owner: 'accepts', afterTyping: 'OWaNER', afterInsert: 'next', valid: false },
  { owner: 'transforms', afterTyping: 'OWANER', afterInsert: 'NEXT', valid: true },
] as const)(
  'InputText honors an owner that $owner after trusted text edits',
  async ({ owner, afterTyping, afterInsert, valid }) => {
    const model = shallowRef('OWNER');
    const updates: string[] = [];
    const nativeEvents: { trusted: boolean; target: EventTarget | null; type: string }[] = [];
    const view = await render(() =>
      h('form', { 'aria-label': 'Edit form' }, [
        h(InputText, {
          label: 'Code',
          name: 'code',
          required: true,
          pattern: '[A-Z]+',
          modelValue: model.value,
          ...(owner === 'fixed prop'
            ? {}
            : {
                'onUpdate:modelValue': (value: string) => {
                  updates.push(value);
                  if (owner === 'accepts') model.value = value;
                  if (owner === 'transforms') model.value = value.toUpperCase();
                },
              }),
          onInput: (event: Event) =>
            nativeEvents.push({
              trusted: event.isTrusted,
              target: event.currentTarget,
              type: event instanceof InputEvent ? event.inputType : '',
            }),
        }),
      ]),
    );
    const field = view.getByRole('textbox', { name: fieldName('Code') });
    const input = nativeInput(field.element());
    const form = input.form;
    if (!form) throw new Error('Expected a native form');
    await field.click();
    input.setSelectionRange(2, 2);
    await userEvent.keyboard('a');
    await expect.element(field).toHaveValue(afterTyping);
    expect(new FormData(form).get('code')).toBe(afterTyping);
    expect(input.validity.valid).toBe(valid);
    if (owner === 'accepts') {
      expect([input.selectionStart, input.selectionEnd]).toEqual([3, 3]);
    }

    input.select();
    await pasteText('next');
    await expect.element(field).toHaveValue(afterInsert);
    expect(new FormData(form).get('code')).toBe(afterInsert);
    expect(form.checkValidity()).toBe(valid);
    expect(model.value).toBe(afterInsert);
    expect(updates).toEqual(owner === 'fixed prop' ? [] : ['OWaNER', 'next']);
    expect(nativeEvents).toEqual([
      { trusted: true, target: input, type: 'insertText' },
      { trusted: true, target: input, type: 'insertFromPaste' },
    ]);
    expect(field.element()).toBe(input);
    await expect.element(field).toHaveFocus();
  },
);

test.each([
  {
    change: 'helper-owned normalization',
    pasted: 'other ',
    listenerValue: undefined,
    expected: 'OWNER',
  },
  {
    change: 'a later listener write',
    pasted: 'other ',
    listenerValue: 'other',
    expected: 'other',
  },
  {
    change: 'a listener write that trims to the original draft',
    pasted: 'other',
    listenerValue: ' other ',
    expected: 'other',
  },
])(
  'InputText distinguishes $change after a declined trusted paste and immediate blur',
  async ({ pasted, listenerValue, expected }) => {
    const proposals: string[] = [];
    const nativeEdits: { type: string; value: string; trusted: boolean }[] = [];
    const changes: boolean[] = [];
    const view = await render(() =>
      h('form', [
        h(InputText, {
          label: 'Code',
          name: 'code',
          modelValue: 'OWNER',
          modelModifiers: { trim: true },
          'onUpdate:modelValue': (value: string) => proposals.push(value),
          onInput(event: Event) {
            if (
              !(event instanceof InputEvent) ||
              !(event.currentTarget instanceof HTMLInputElement)
            )
              return;
            const input = event.currentTarget;
            nativeEdits.push({
              type: event.inputType,
              value: input.value,
              trusted: event.isTrusted,
            });
            if (listenerValue !== undefined) input.value = listenerValue;
            input.blur();
          },
          onChange: (event: Event) => changes.push(event.isTrusted),
        }),
      ]),
    );
    const field = view.getByRole('textbox');
    const input = nativeInput(field.element());
    const form = input.form;
    if (!form) throw new Error('Expected a native form');
    await field.click();
    input.select();
    await pasteText(pasted);
    // Reconciliation of a trusted edit can run in a task after event dispatch.
    await new Promise<void>((resolve) => setTimeout(resolve, 0));

    expect(nativeEdits).toEqual([{ type: 'insertFromPaste', value: pasted, trusted: true }]);
    expect(changes).toEqual([true]);
    expect(proposals).toEqual(['other']);
    await expect.element(field).not.toHaveFocus();
    expect({ live: input.value, submitted: new FormData(form).get('code') }).toEqual({
      live: expected,
      submitted: expected,
    });
  },
);

test.each([
  { observer: 'without a model listener', observe: false },
  { observer: 'with only a model listener', observe: true },
])('Unbound InputText preserves native whitespace on change $observer', async ({ observe }) => {
  const proposals: string[] = [];
  const changes: boolean[] = [];
  const view = await render(() =>
    h('form', [
      h(InputText, {
        label: 'City',
        name: 'city',
        defaultValue: 'Kyoto',
        modelModifiers: { trim: true },
        ...(observe ? { 'onUpdate:modelValue': (value: string) => proposals.push(value) } : {}),
        onChange: (event: Event) => changes.push(event.isTrusted),
      }),
    ]),
  );
  const field = view.getByRole('textbox');
  const input = nativeInput(field.element());
  const form = input.form;
  if (!form) throw new Error('Expected a native form');
  await field.click();
  input.select();
  await pasteText(' Osaka ');
  expect(input.value).toBe(' Osaka ');
  await userEvent.tab();

  expect(changes).toEqual([true]);
  expect(proposals).toEqual(observe ? ['Osaka'] : []);
  expect({ live: input.value, submitted: new FormData(form).get('city') }).toEqual({
    live: ' Osaka ',
    submitted: ' Osaka ',
  });
});

test('InputText distinguishes an explicit undefined modelValue from an omitted prop with a listener', async () => {
  const updates: string[] = [];
  const defaultValue = shallowRef('Kyoto');
  const supportText = shallowRef('');
  const view = await render(() =>
    h('form', [
      h(InputText, {
        label: 'Controlled',
        modelValue: undefined,
        defaultValue: 'Ignored',
        name: 'controlled',
        required: true,
      }),
      h(InputText, {
        label: 'Observed',
        defaultValue: defaultValue.value,
        supportText: supportText.value,
        name: 'observed',
        required: true,
        'onUpdate:modelValue': (value: string) => updates.push(value),
      }),
    ]),
  );
  const controlled = view.getByRole('textbox', { name: /Controlled/ });
  const observed = view.getByRole('textbox', { name: /Observed/ });
  const controlledInput = nativeInput(controlled.element());
  const form = controlledInput.form;
  if (!form) throw new Error('Expected a native form');
  await expect.element(controlled).toHaveValue('');
  await controlled.fill('declined');
  await expect.element(controlled).toHaveValue('');
  expect(controlledInput.validity.valueMissing).toBe(true);
  await expect.element(observed).toHaveValue('Kyoto');
  defaultValue.value = 'Osaka';
  await expect.element(observed).toHaveValue('Osaka');
  await observed.fill('Tokyo');
  defaultValue.value = 'Sendai';
  supportText.value = 'Choose your city.';
  await expect.element(observed).toHaveAccessibleDescription('Choose your city.');
  await expect.element(observed).toHaveValue('Tokyo');
  expect(nativeInput(observed.element()).defaultValue).toBe('Sendai');
  expect(updates).toEqual(['Tokyo']);
  expect([...new FormData(form)]).toEqual([
    ['controlled', ''],
    ['observed', 'Tokyo'],
  ]);

  const settled = afterNativeReset(form);
  form.reset();
  expect(new FormData(form).get('observed')).toBe('Sendai');
  await settled;
  expect(updates).toEqual(['Tokyo', 'Sendai']);
  await expect.element(observed).toHaveValue('Sendai');
});

test.each([
  { owner: 'declines', accepts: false, liveValue: '' },
  { owner: 'accepts', accepts: true, liveValue: ' ' },
])(
  'InputText v-model.trim only keeps a focused space if its initially undefined owner $owner',
  async ({ accepts, liveValue }) => {
    const model = shallowRef<string>();
    const updates: string[] = [];
    const bubbledEdits: string[] = [];
    const view = await render(() =>
      h(
        'form',
        {
          onInput(event: Event) {
            if (event.isTrusted && event.target instanceof HTMLInputElement) {
              bubbledEdits.push(event.target.value);
            }
          },
        },
        [
          h(InputText, {
            label: 'Trimmed',
            name: 'trimmed',
            required: true,
            modelValue: model.value,
            modelModifiers: { trim: true },
            'onUpdate:modelValue': (value: string) => {
              updates.push(value);
              if (accepts) model.value = value;
            },
          }),
        ],
      ),
    );
    const field = view.getByRole('textbox');
    const input = nativeInput(field.element());
    const form = input.form;
    if (!form) throw new Error('Expected a native form');
    await field.click();
    await userEvent.keyboard(' ');
    await expect.element(field).toHaveValue(liveValue);
    expect(updates).toEqual(['']);
    expect(bubbledEdits).toEqual([' ']);
    expect(model.value).toBe(accepts ? '' : undefined);
    expect(new FormData(form).get('trimmed')).toBe(liveValue);
    expect(input.validity.valueMissing).toBe(!accepts);
    if (accepts) expect(input.selectionStart).toBe(1);

    await userEvent.tab();
    await expect.element(field).toHaveValue('');
    expect(new FormData(form).get('trimmed')).toBe('');
    expect(input.validity.valueMissing).toBe(true);
    expect(updates).toEqual(['']);
  },
);

test('InputText v-model stays in sync with typing, parent edits, form-owner reset and native submission', async () => {
  const view = await render(InputTextForm);
  const field = view.getByRole('textbox', { name: /Name/ });
  const model = (value: string) => view.getByText(`Model: ${value}`);
  const submit = view.getByRole('button', { name: 'Submit' });
  const submitted = view.getByRole('status');
  await expect.element(field).toHaveValue('初期値');
  await field.fill('山田');
  await expect.element(model('山田')).toBeVisible();
  await submit.click();
  await expect.element(submitted).toHaveTextContent('[["name","山田"]]');
  await view.getByRole('button', { name: 'Set from parent' }).click();
  await expect.element(field).toHaveValue('親から設定');
  await expect.element(field).toHaveFocus();
  await view.getByRole('button', { name: 'Reset model' }).click();
  await expect.element(model('初期値')).toBeVisible();
  await expect.element(field).toHaveValue('初期値');
  await submit.click();
  await expect.element(submitted).toHaveTextContent('[["name","初期値"]]');
});

test('InputText v-model.trim normalizes native submission after blur without a parent update', async () => {
  const view = await render(InputTextForm, { props: { trim: true } });
  const field = view.getByRole('textbox');
  const model = view.getByText(/^Model:/);
  await expect.element(field).toHaveValue('初期値');
  await field.fill('初期値 ');
  await expect.element(field).toHaveValue('初期値 ');
  expect(model.element().textContent).toBe('Model: 初期値');
  await view.getByRole('button', { name: 'Submit' }).click();
  await expect.element(view.getByRole('status')).toHaveTextContent('[["name","初期値"]]');
  await expect.element(field).toHaveValue('初期値');
  expect(model.element().textContent).toBe('Model: 初期値');
  await expect.element(field).not.toHaveAttribute('modelmodifiers');
});

test.each([
  { binding: 'v-model', trim: false },
  { binding: 'v-model.trim', trim: true },
])(
  'InputText $binding defers IME edits and flushes compositionend and change in Chromium',
  async ({ trim }) => {
    const view = await render(InputTextForm, { props: { startEmpty: true, trim } });
    const field = view.getByRole('textbox', { name: /Name/ });
    const input = nativeInput(field.element());
    await expect.element(field).toHaveValue('');
    await field.click();
    for (const [draft, committed, end, previous] of [
      ['やま', '山田', 'compositionend', 'empty'],
      ['とうきょう', '東京', 'change', '山田'],
    ] as const) {
      input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      input.value = draft;
      input.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
      await expect.element(view.getByText(`Model: ${previous}`)).toBeVisible();
      expect(input.value).toBe(draft);
      input.value = committed;
      input.dispatchEvent(new Event(end, { bubbles: true }));
      await expect.element(view.getByText(`Model: ${committed}`)).toBeVisible();
      expect(field.element()).toBe(input);
      await expect.element(field).toHaveFocus();
    }
  },
);

test.each(['compositionend', 'change'])(
  'InputText matches native Vue IME input propagation on %s',
  async (end) => {
    const nativeModel = shallowRef('owner');
    const controlledModel = shallowRef('owner');
    const proposals: string[] = [];
    function inputDetails(event: Event) {
      if (!(event.target instanceof HTMLInputElement)) throw new Error('Expected a native input');
      return {
        type: event.type,
        plain: event.constructor === Event,
        bubbles: event.bubbles,
        composed: event.composed,
        inputType: event instanceof InputEvent ? event.inputType : null,
        composing: event instanceof InputEvent ? event.isComposing : null,
        value: event.target.value,
      };
    }
    const targetEdits: ReturnType<typeof inputDetails>[] = [];
    const capturedEdits: typeof targetEdits = [];
    const bubbledEdits: typeof targetEdits = [];
    const onInput = (event: Event) => targetEdits.push(inputDetails(event));
    const view = await render(() =>
      h(
        'form',
        {
          onInputCapture: (event: Event) => capturedEdits.push(inputDetails(event)),
          onInput: (event: Event) => bubbledEdits.push(inputDetails(event)),
        },
        [
          h('input', { 'aria-label': 'Native unbound', onInput }),
          withDirectives(
            h('input', {
              'aria-label': 'Native v-model',
              onInput,
              'onUpdate:modelValue': (value: string) => {
                proposals.push(value);
                nativeModel.value = value;
              },
            }),
            [[vModelText, nativeModel.value]],
          ),
          h(InputText, { label: 'Unbound', onInput }),
          h(InputText, {
            label: 'Observed',
            onInput,
            'onUpdate:modelValue': (value: string) => proposals.push(value),
          }),
          h(InputText, {
            label: 'Controlled',
            modelValue: controlledModel.value,
            onInput,
            'onUpdate:modelValue': (value: string) => {
              proposals.push(value);
              controlledModel.value = value;
            },
          }),
        ],
      ),
    );

    const draft = {
      type: 'input',
      plain: false,
      bubbles: true,
      composed: true,
      inputType: 'insertCompositionText',
      composing: true,
      value: 'やま',
    };
    const fallback = {
      type: 'input',
      plain: true,
      bubbles: false,
      composed: false,
      inputType: null,
      composing: null,
      value: '山田',
    };
    const terminal = { ...draft, composing: false, value: '山田' };
    for (const { name, hasFallback, expectedProposals } of [
      { name: 'Native unbound', hasFallback: false, expectedProposals: [] },
      { name: 'Native v-model', hasFallback: true, expectedProposals: ['山田', '山田'] },
      { name: 'Unbound', hasFallback: false, expectedProposals: [] },
      { name: 'Observed', hasFallback: true, expectedProposals: ['山田'] },
      { name: 'Controlled', hasFallback: true, expectedProposals: ['山田'] },
    ]) {
      const field = view.getByRole('textbox', { name, exact: true });
      const input = nativeInput(field.element());
      await field.click();
      targetEdits.length = 0;
      capturedEdits.length = 0;
      bubbledEdits.length = 0;
      proposals.length = 0;
      input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      input.value = 'やま';
      input.dispatchEvent(
        new InputEvent('input', {
          bubbles: true,
          composed: true,
          inputType: 'insertCompositionText',
          isComposing: true,
        }),
      );
      expect(proposals, name).toEqual([]);
      input.value = '山田';
      input.dispatchEvent(new Event(end, { bubbles: true }));
      expect(proposals, name).toEqual(hasFallback ? ['山田'] : []);
      const beforeTerminal = hasFallback ? [draft, fallback] : [draft];
      expect(targetEdits, name).toEqual(beforeTerminal);
      expect(capturedEdits, name).toEqual(beforeTerminal);
      expect(bubbledEdits, name).toEqual([draft]);
      input.dispatchEvent(
        new InputEvent('input', { bubbles: true, composed: true, inputType: terminal.inputType }),
      );
      await nextTick();

      expect(targetEdits, name).toEqual([...beforeTerminal, terminal]);
      expect(capturedEdits, name).toEqual([...beforeTerminal, terminal]);
      expect(bubbledEdits, name).toEqual([draft, terminal]);
      expect(proposals, name).toEqual(expectedProposals);
      expect(input.value, name).toBe('山田');
    }
    expect(nativeModel.value).toBe('山田');
    expect(controlledModel.value).toBe('山田');
  },
);

test.each(
  ['compositionend', 'change'].flatMap((end) => [
    { end, capture: 'stop', terminal: '山田', expected: ['山田'] },
    { end, capture: 'rewrite', terminal: '山本', expected: ['山本'] },
    { end, capture: 'rewrite', terminal: '山田', expected: ['山本', '山田'] },
  ]),
)(
  'InputText deduplicates only the IME draft proposed after capture ($end, $capture, $terminal)',
  async ({ end, capture, terminal, expected }) => {
    const model = shallowRef('Owner');
    const proposals: string[] = [];
    const captureEvents: Event[] = [];
    const targetEvents: Event[] = [];
    const formEvents: Event[] = [];
    const view = await render(() =>
      h(
        'form',
        {
          onInputCapture(event: Event) {
            captureEvents.push(event);
            if (event.bubbles) return;
            if (capture === 'stop') event.stopPropagation();
            else if (event.target instanceof HTMLInputElement) event.target.value = '山本';
          },
          onInput: (event: Event) => formEvents.push(event),
        },
        [
          h(InputText, {
            label: 'Name',
            name: 'name',
            modelValue: model.value,
            onInput: (event: Event) => targetEvents.push(event),
            'onUpdate:modelValue': (value: string) => {
              proposals.push(value);
              model.value = value;
            },
          }),
        ],
      ),
    );
    const input = nativeInput(view.getByRole('textbox').element());
    // Vue ignores a listener attached in the same Date.now() millisecond as the event.
    const mountedAt = Date.now();
    while (Date.now() === mountedAt) {
      await new Promise<void>((resolve) => setTimeout(resolve, 1));
    }
    const form = input.form;
    if (!form) throw new Error('Expected a native form');
    input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    input.value = '山田';
    input.dispatchEvent(new Event(end, { bubbles: true }));
    expect(proposals).toEqual(capture === 'stop' ? [] : ['山本']);
    expect(captureEvents).toHaveLength(1);
    const [fallback] = captureEvents;
    expect(fallback?.constructor).toBe(Event);
    expect(fallback?.bubbles).toBe(false);
    expect(targetEvents).toEqual(capture === 'stop' ? [] : [fallback]);
    expect(formEvents).toEqual([]);

    input.value = terminal;
    const browserInput = new InputEvent('input', {
      bubbles: true,
      inputType: 'insertCompositionText',
    });
    input.dispatchEvent(browserInput);
    await nextTick();
    expect(captureEvents).toEqual([fallback, browserInput]);
    expect(targetEvents).toEqual(capture === 'stop' ? [browserInput] : [fallback, browserInput]);
    expect(formEvents).toEqual([browserInput]);
    expect(
      {
        proposals,
        live: input.value,
        model: model.value,
        submitted: new FormData(form).get('name'),
      },
      `${capture}, terminal ${terminal}`,
    ).toEqual({
      proposals: expected,
      live: terminal,
      model: terminal,
      submitted: terminal,
    });
  },
);

async function renderExternalForm(onModelUpdate: (value: string) => void, initialError?: string) {
  const props: InstanceType<typeof InputTextExternalForm>['$props'] =
    initialError === undefined ? { onModelUpdate } : { onModelUpdate, initialError };
  const view = await render(InputTextExternalForm, { props });
  const field = view.getByRole('textbox', { name: 'Email' });
  const input = nativeInput(field.element());
  const form = view.getByRole('form', { name: 'Primary form' }).element();
  const alternate = view.getByRole('form', { name: 'Alternate form' }).element();
  if (!(form instanceof HTMLFormElement) || !(alternate instanceof HTMLFormElement)) {
    throw new Error('Expected native forms');
  }
  expect(form.contains(input)).toBe(false);
  expect(input.form).toBe(form);
  return { view, field, input, form, alternate, model: view.getByText(/^Model:/) };
}

function afterNativeReset(form: HTMLFormElement) {
  // Wait through a task queued from the reset event, including on paths that should do nothing.
  return new Promise<void>((resolve) => {
    form.addEventListener('reset', () => setTimeout(resolve, 0), { once: true });
  });
}

test('InputText synchronizes v-model and FormData after programmatic reset of its external form', async () => {
  const updates: string[] = [];
  const { field, input, form, model } = await renderExternalForm((value) => updates.push(value));
  await field.fill('changed@example.jp');
  await expect.element(model).toHaveTextContent('Model: changed@example.jp');
  expect(new FormData(form).get('email')).toBe('changed@example.jp');
  updates.length = 0;

  const settled = afterNativeReset(form);
  form.reset();
  expect(input.value).toBe('');
  expect(new FormData(form).get('email')).toBe('');
  await settled;
  expect(updates).toEqual(['']);
  expect(model.element().textContent?.trim()).toBe('Model:');
  expect(input.value).toBe('');
  expect(new FormData(form).get('email')).toBe('');
});

test('InputText does not resurrect an input dispatched in the same task as native reset', async () => {
  const updates: string[] = [];
  const { input, form, model } = await renderExternalForm((value) => updates.push(value));
  const settled = afterNativeReset(form);
  input.value = 'queued@example.jp';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  form.reset();
  expect(input.value).toBe('');
  await settled;
  expect(updates).toEqual(['queued@example.jp', '']);
  expect(model.element().textContent?.trim()).toBe('Model:');
  expect(input.value).toBe('');
  expect(new FormData(form).get('email')).toBe('');
});

test('InputText retains the native reset when the form reset handler only clears errorText', async () => {
  const updates: string[] = [];
  const { field, input, form, model } = await renderExternalForm(
    (value) => updates.push(value),
    'Check this address.',
  );
  await field.fill('changed@example.jp');
  await expect.element(field).toHaveAccessibleDescription('Check this address.');
  updates.length = 0;

  const settled = afterNativeReset(form);
  form.reset();
  expect(input.value).toBe('');
  await settled;
  await expect.element(field).not.toHaveAttribute('aria-describedby');
  expect(updates).toEqual(['']);
  expect(model.element().textContent?.trim()).toBe('Model:');
  expect(input.value).toBe('');
  expect(new FormData(form).get('email')).toBe('');
});

test('InputText snapshots a completed reset before an already queued Vue update', async () => {
  const updates: string[] = [];
  const { view, field, input, form, alternate, model } = await renderExternalForm((value) =>
    updates.push(value),
  );
  await field.fill('changed@example.jp');
  input.defaultValue = 'native-default@example.jp';
  updates.length = 0;

  const settled = afterNativeReset(form);
  const rerendered = view.rerender({ alternateOwner: true });
  expect(input.form).toBe(form);
  form.reset();
  expect(input.value).toBe('native-default@example.jp');
  await rerendered;
  await settled;
  expect(input.form).toBe(alternate);
  expect(updates).toEqual(['native-default@example.jp']);
  expect(model.element().textContent).toBe('Model: native-default@example.jp');
  expect(new FormData(alternate).get('email')).toBe('native-default@example.jp');
});

test('InputText keeps a completed native reset when its form attr is immediately reassociated', async () => {
  const updates: string[] = [];
  const { field, input, form, alternate, model } = await renderExternalForm((value) =>
    updates.push(value),
  );
  await field.fill('changed@example.jp');
  updates.length = 0;

  const settled = afterNativeReset(form);
  form.reset();
  input.setAttribute('form', alternate.id);
  expect(input.form).toBe(alternate);
  expect(input.value).toBe('');
  await settled;
  expect(updates).toEqual(['']);
  expect(model.element().textContent?.trim()).toBe('Model:');
  expect(new FormData(form).has('email')).toBe(false);
  expect(new FormData(alternate).get('email')).toBe('');
});

test('InputText keeps an accepted native reset when a second reset is canceled in the same turn', async () => {
  const updates: string[] = [];
  const { field, input, form, model } = await renderExternalForm((value) => updates.push(value));
  await field.fill('changed@example.jp');
  updates.length = 0;

  const settled = afterNativeReset(form);
  form.reset();
  form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  form.reset();
  expect(input.value).toBe('');
  await settled;
  expect(updates).toEqual(['']);
  expect(model.element().textContent?.trim()).toBe('Model:');
  expect(new FormData(form).get('email')).toBe('');
});

test('InputText honors capture cancellation but not preventDefault after a programmatic reset', async () => {
  const updates: string[] = [];
  const { field, input, form, model } = await renderExternalForm((value) => updates.push(value));
  await field.fill('changed@example.jp');
  updates.length = 0;

  form.addEventListener('reset', (event) => event.preventDefault(), { capture: true, once: true });
  const canceled = afterNativeReset(form);
  form.reset();
  await canceled;
  expect(updates).toEqual([]);
  expect(model.element().textContent).toBe('Model: changed@example.jp');
  expect(new FormData(form).get('email')).toBe('changed@example.jp');

  for (const target of [form, window]) {
    await field.fill('changed@example.jp');
    updates.length = 0;
    let lateCancellation = false;
    target.addEventListener(
      'reset',
      (event) => {
        queueMicrotask(() => {
          event.preventDefault();
          lateCancellation = event.defaultPrevented;
        });
      },
      { capture: true, once: true },
    );
    const settled = afterNativeReset(form);
    form.reset();
    expect(input.value).toBe('');
    expect(lateCancellation).toBe(false);
    await settled;
    expect(lateCancellation).toBe(true);
    expect(updates).toEqual(['']);
    expect(model.element().textContent?.trim()).toBe('Model:');
    expect(new FormData(form).get('email')).toBe('');
  }
});

test.each([
  { owner: 'declines', final: 'Owner' },
  { owner: 'transforms', final: 'Transformed reset' },
])(
  'InputText observes native reset after a declined edit to the same default when the owner $owner the reset',
  async ({ owner, final }) => {
    const model = shallowRef('Owner');
    const updates: string[] = [];
    const view = await render(() =>
      h('form', [
        h(InputText, {
          label: 'Name',
          name: 'name',
          modelValue: model.value,
          'onUpdate:modelValue': (value: string) => {
            updates.push(value);
            if (updates.length === 2 && owner === 'transforms') model.value = 'Transformed reset';
          },
        }),
      ]),
    );
    const field = view.getByRole('textbox', { name: 'Name' });
    const input = nativeInput(field.element());
    const form = input.form;
    if (!form) throw new Error('Expected a native form');
    await field.click();
    expect(input.defaultValue).toBe('');
    const settled = afterNativeReset(form);
    input.value = input.defaultValue;
    input.dispatchEvent(new InputEvent('input', { bubbles: true }));
    expect(updates).toEqual(['']);
    form.reset();
    expect(new FormData(form).get('name')).toBe('');
    await settled;
    expect(updates).toEqual(['', '']);
    expect(model.value).toBe(final);
    expect(new FormData(form).get('name')).toBe(final);
    expect(input.selectionStart).toBe(final.length);
    await expect.element(field).toHaveFocus();
  },
);

test('InputText does not apply an older reset after the composing change fallback commits', async () => {
  const updates: string[] = [];
  const { view, input, form } = await renderExternalForm((value) => updates.push(value));
  await view.rerender({ declineUpdates: true });
  input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
  const settled = afterNativeReset(form);
  form.reset();
  await nextTick();
  input.value = 'committed@example.jp';
  input.dispatchEvent(new Event('change', { bubbles: true }));
  await settled;
  expect(updates).toEqual(['committed@example.jp']);
  expect(new FormData(form).get('email')).toBe('initial@example.jp');
});

test('InputText recognizes a completed reset when dirty native text matches the reset default', async () => {
  const updates: string[] = [];
  const { view, input, form, model } = await renderExternalForm((value) => updates.push(value));
  await view.rerender({ declineUpdates: true });
  // Set the native dirty value flag without an edit that the unchanged owner would decline.
  input.value = input.defaultValue;
  expect(model.element().textContent).toBe('Model: initial@example.jp');
  expect(input.value).toBe(input.defaultValue);
  window.addEventListener('reset', (event) => queueMicrotask(() => event.preventDefault()), {
    capture: true,
    once: true,
  });
  const settled = afterNativeReset(form);
  form.reset();
  await settled;
  expect(updates).toEqual(['']);
  expect(input.value).toBe('initial@example.jp');
  expect(new FormData(form).get('email')).toBe('initial@example.jp');
});

test.each(['detached host', 'shadow root'] as const)(
  'InputText observes its external form after mounting in a %s',
  async (location) => {
    const updates: string[] = [];
    const host = document.createElement('div');
    const root = location === 'shadow root' ? host.attachShadow({ mode: 'open' }) : document.body;
    const form = document.createElement('form');
    const container = document.createElement('div');
    form.id = 'late-input-text-form';
    root.append(form);
    if (location === 'shadow root') {
      root.append(container);
      document.body.append(host);
    }
    const app = createApp(InputText, {
      label: 'Email',
      modelValue: 'initial@example.jp',
      'onUpdate:modelValue': (value: string) => updates.push(value),
      form: form.id,
      name: 'email',
    });
    app.mount(container);
    try {
      await nextTick();
      const input = container.querySelector('input');
      if (!input) throw new Error('Expected a native input');
      if (location === 'detached host') {
        expect(input.form).toBe(null);
        root.append(container);
      }
      expect(input.form).toBe(form);
      const settled = afterNativeReset(form);
      form.reset();
      expect(input.value).toBe('');
      await settled;
      expect(updates).toEqual(['']);
      expect(input.value).toBe('initial@example.jp');
      expect(new FormData(form).get('email')).toBe('initial@example.jp');
    } finally {
      app.unmount();
      form.remove();
      container.remove();
      host.remove();
    }
  },
);

test('InputText reads a trusted external button reset and respects a later cancellation', async () => {
  const updates: string[] = [];
  const { view, field, input, form, model } = await renderExternalForm((value) =>
    updates.push(value),
  );
  const reset = view.getByRole('button', { name: 'Reset primary' });
  input.defaultValue = 'native-default@example.jp';
  await field.fill('changed@example.jp');
  updates.length = 0;

  // A bubbling listener runs after the component observes reset during capture.
  const cancel = (event: Event) => event.preventDefault();
  document.addEventListener('reset', cancel, { once: true });
  try {
    const settled = afterNativeReset(form);
    await reset.click();
    await settled;
    expect(updates).toEqual([]);
    expect(model.element().textContent).toBe('Model: changed@example.jp');
    expect(input.value).toBe('changed@example.jp');
    expect(new FormData(form).get('email')).toBe('changed@example.jp');
  } finally {
    document.removeEventListener('reset', cancel);
  }

  let trusted = false;
  form.addEventListener('reset', (event) => (trusted = event.isTrusted), { once: true });
  const settled = afterNativeReset(form);
  await reset.click();
  await settled;
  expect(trusted).toBe(true);
  expect(updates).toEqual(['native-default@example.jp']);
  expect(model.element().textContent).toBe('Model: native-default@example.jp');
  expect(input.value).toBe('native-default@example.jp');
  expect(new FormData(form).get('email')).toBe('native-default@example.jp');
});

test('InputText restores an authoritative v-model when its owner declines the reset value', async () => {
  const updates: string[] = [];
  const { view, field, input, form, model } = await renderExternalForm((value) =>
    updates.push(value),
  );
  await field.fill('kept@example.jp');
  await view.rerender({ declineUpdates: true });
  updates.length = 0;
  const settled = afterNativeReset(form);
  form.reset();
  expect(input.value).toBe('');
  await settled;
  expect(updates).toEqual(['']);
  expect(model.element().textContent).toBe('Model: kept@example.jp');
  expect(input.value).toBe('kept@example.jp');
  expect(new FormData(form).get('email')).toBe('kept@example.jp');
});

test('InputText follows its current external owner without overwriting subsequent edits', async () => {
  const updates: string[] = [];
  const { view, field, input, form, alternate, model } = await renderExternalForm((value) =>
    updates.push(value),
  );
  await field.fill('changed@example.jp');
  await view.rerender({ alternateOwner: true });
  expect(input.form).toBe(alternate);
  expect(field.element()).toBe(input);
  updates.length = 0;
  const previousOwnerSettled = afterNativeReset(form);
  form.reset();
  await previousOwnerSettled;
  expect(updates).toEqual([]);
  expect(input.value).toBe('changed@example.jp');
  expect(new FormData(form).has('email')).toBe(false);

  const settled = afterNativeReset(alternate);
  alternate.reset();
  input.value = 'subsequent@example.jp';
  input.dispatchEvent(new InputEvent('input', { bubbles: true }));
  await nextTick();
  await settled;
  expect(updates).toEqual(['subsequent@example.jp']);
  expect(model.element().textContent).toBe('Model: subsequent@example.jp');
  expect(input.value).toBe('subsequent@example.jp');
  expect(new FormData(alternate).get('email')).toBe('subsequent@example.jp');

  updates.length = 0;
  const compositionReset = afterNativeReset(alternate);
  alternate.reset();
  input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
  input.value = 'draft@example.jp';
  input.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
  await compositionReset;
  expect(updates).toEqual([]);
  expect(model.element().textContent).toBe('Model: subsequent@example.jp');
  expect(input.value).toBe('draft@example.jp');
  input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
  await nextTick();
  expect(updates).toEqual(['draft@example.jp']);
  expect(model.element().textContent).toBe('Model: draft@example.jp');

  updates.length = 0;
  const finalReset = afterNativeReset(alternate);
  alternate.reset();
  await finalReset;
  expect(updates).toEqual(['']);
  expect(model.element().textContent?.trim()).toBe('Model:');
  expect(input.value).toBe('');
  expect(new FormData(alternate).get('email')).toBe('');
});

test('InputText does not replace a newer parent model after an external reset', async () => {
  const updates: string[] = [];
  const { view, field, input, form, model } = await renderExternalForm((value) =>
    updates.push(value),
  );
  await field.fill('changed@example.jp');
  updates.length = 0;
  const settled = afterNativeReset(form);
  form.reset();
  await view.rerender({ parentValue: 'parent@example.jp' });
  await settled;
  expect(updates).toEqual([]);
  expect(model.element().textContent).toBe('Model: parent@example.jp');
  expect(input.value).toBe('parent@example.jp');
  expect(new FormData(form).get('email')).toBe('parent@example.jp');
});

test('Unbound InputText preserves native default values, external form ownership and reset', async () => {
  const form = document.createElement('form');
  form.id = 'unbound-input-text-form';
  document.body.append(form);
  try {
    const view = await render(InputText, {
      props: { label: 'Location', defaultValue: 'Kyoto', supportText: '' },
      attrs: { form: form.id, name: 'location' },
    });
    const field = view.getByRole('textbox', { name: 'Location' });
    const input = nativeInput(field.element());
    expect(input.form).toBe(form);
    expect(input.defaultValue).toBe('Kyoto');
    await expect.element(field).toHaveValue('Kyoto');
    await field.fill('Tokyo');
    await view.rerender({ supportText: 'Choose your city.' });
    await expect.element(field).toHaveValue('Tokyo');
    expect(new FormData(form).get('location')).toBe('Tokyo');
    form.reset();
    await expect.element(field).toHaveValue('Kyoto');
    expect(new FormData(form).get('location')).toBe('Kyoto');
  } finally {
    form.remove();
  }
});

test('InputText example distinguishes native invalid, read-only and disabled controls', async () => {
  const view = await render(Example);
  const email = view.getByRole('textbox', { name: /メールアドレス/ });
  const receipt = view.getByRole('textbox', { name: /受付番号/ });
  const representative = view.getByRole('textbox', { name: /代理人の連絡先/ });
  await expect.element(email).toHaveAccessibleDescription('申請内容の控えを受け取るアドレスです。');
  await email.fill('not-an-email');
  await userEvent.tab();
  await expect
    .element(email)
    .toHaveAccessibleDescription(
      'メールアドレスを正しい形式で入力してください。 申請内容の控えを受け取るアドレスです。',
    );
  await expect.element(email).toHaveAttribute('aria-invalid', 'true');
  await receipt.hover();
  const emailInput = nativeInput(email.element());
  expect(getComputedStyle(emailInput).borderTopColor).toBe('rgb(236, 0, 0)');
  expect(emailInput.validity.typeMismatch).toBe(true);
  await expect.element(receipt).toHaveFocus();
  const receiptInput = nativeInput(receipt.element());
  expect(receiptInput.readOnly).toBe(true);
  expect(getComputedStyle(receiptInput).borderTopStyle).toBe('dashed');
  await expect.element(representative).toBeDisabled();
  await expect.element(representative).not.toHaveAttribute('aria-invalid');
  const disabledInput = nativeInput(representative.element());
  expect(getComputedStyle(disabledInput).borderTopColor).toBe('rgb(179, 179, 179)');
  disabledInput.focus();
  await expect.element(receipt).toHaveFocus();
  const form = emailInput.form;
  if (!form) throw new Error('Expected example form');
  expect(new FormData(form).has('representative')).toBe(false);
  await email.fill('valid@example.jp');
  await expect.element(email).not.toHaveAttribute('aria-invalid');
  await view.getByRole('button', { name: '送信', exact: true }).click();
  await expect
    .element(view.getByRole('status'))
    .toHaveTextContent('送信内容: valid@example.jp（A-102）');
});
