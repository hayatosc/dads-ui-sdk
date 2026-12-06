import { expect, expectTypeOf, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { h, nextTick, shallowRef } from 'vue';
import { render } from 'vitest-browser-vue';
import { Textarea } from '@dads-ui/vue/textarea';
import Example from '../../apps/docs/src/examples/vue/textarea.vue';
import TextareaForm from './TextareaForm.vue';
import { fieldName } from './field-name';

function nativeTextarea(element: Element) {
  if (!(element instanceof HTMLTextAreaElement)) throw new Error('Expected a native textarea');
  return element;
}

function afterNativeReset(form: HTMLFormElement) {
  // Include paths that must not emit an update, even after the reset task runs.
  return new Promise<void>((resolve) => {
    form.addEventListener('reset', () => setTimeout(resolve, 0), { once: true });
  });
}

test('Textarea associates the label slot, visible error and support with the native control', async () => {
  type Props = InstanceType<typeof Textarea>['$props'];
  expectTypeOf<{ label: string; characterLimit: number }>().not.toExtend<Props>();
  expectTypeOf<{
    label: string;
    characterLimit: number;
    modelValue: undefined;
  }>().toExtend<Props>();
  const focus = vi.fn();
  const view = await render<typeof Textarea>(Textarea, {
    props: {
      label: 'Note',
      supportText: 'Use several lines.',
      errorText: 'Add more detail.',
      required: true,
      class: ['rounded-none'],
    },
    attrs: {
      name: 'note',
      'aria-describedby': 'context',
      'aria-invalid': 'grammar',
      'data-purpose': 'application',
      onFocus: focus,
    },
    slots: { label: () => h('strong', 'Detailed note') },
  });
  const field = view.getByRole('textbox', { name: fieldName('Detailed note') });
  const node = nativeTextarea(field.element());
  const id = node.id;
  expect(id).not.toBe('');
  expect(node.labels?.[0]?.htmlFor).toBe(id);
  expect(node.rows).toBe(2);
  expect(node.required).toBe(true);
  expect(node.validity.valueMissing).toBe(true);
  expect(node.validity.customError).toBe(false);
  const label = view.getByText('Detailed note', { exact: true });
  expect(label.element().tagName).toBe('STRONG');
  await label.click();
  await expect.element(field).toHaveFocus();
  expect(focus).toHaveBeenCalledTimes(1);
  await expect.element(view.getByText('※必須')).toBeVisible();
  await expect.element(view.getByText('Add more detail.')).toBeVisible();
  await expect.element(field).toHaveAccessibleDescription('Add more detail. Use several lines.');
  await expect.element(field).toHaveStyle({ resize: 'vertical', borderRadius: '0px' });
  for (const [name, value] of Object.entries({
    name: 'note',
    'data-purpose': 'application',
    'aria-describedby': `${id}-error ${id}-support context`,
    'aria-invalid': 'true',
  })) {
    await expect.element(field).toHaveAttribute(name, value);
  }

  await view.rerender({ id: 'note', rows: 6, cols: 35, errorText: '', readonly: true });
  expect(field.element()).toBe(node);
  expect(node.labels?.[0]?.htmlFor).toBe('note');
  expect(node.rows).toBe(6);
  expect(node.cols).toBe(35);
  expect(node.readOnly).toBe(true);
  expect(node.willValidate).toBe(false);
  await expect.element(view.getByText('編集不可')).toBeVisible();
  await expect.element(view.getByText('Add more detail.')).not.toBeInTheDocument();
  await expect.element(field).toHaveAttribute('aria-describedby', 'note-support context');
  await expect.element(field).toHaveAttribute('aria-invalid', 'grammar');
});

test('Textarea keeps native multiline defaults, form ownership, constraints and reset without a model', async () => {
  const form = document.createElement('form');
  form.id = 'unbound-textarea-form';
  document.body.append(form);
  try {
    const original = '\n初期\n入力\n';
    const view = await render<typeof Textarea>(Textarea, {
      props: { label: 'Note', defaultValue: original, required: true, minlength: 3 },
      attrs: { form: form.id, name: 'note' },
    });
    const field = view.getByRole('textbox', { name: fieldName('Note') });
    const node = nativeTextarea(field.element());
    expect(node.form).toBe(form);
    expect(node.minLength).toBe(3);
    expect(node.defaultValue).toBe(original);
    await expect.element(field).toHaveValue(original);
    await field.fill('');
    expect(form.checkValidity()).toBe(false);
    expect(node.validity.valueMissing).toBe(true);
    await userEvent.keyboard('x');
    expect(node.validity.tooShort).toBe(true);
    const edited = '住所\n変更';
    await field.fill(edited);
    expect(form.checkValidity()).toBe(true);
    await view.rerender({ defaultValue: '新規\n既定値', supportText: 'Use several lines.' });
    expect(node.defaultValue).toBe('新規\n既定値');
    await expect.element(field).toHaveValue(edited);
    expect(new FormData(form).get('note')).toBe(edited);
    form.reset();
    await expect.element(field).toHaveValue('新規\n既定値');
    expect(new FormData(form).get('note')).toBe('新規\n既定値');
    await expect.element(view.getByText(/\/ 5/)).not.toBeInTheDocument();
  } finally {
    form.remove();
  }
});

test('Textarea v-model counts UTF-16 length across lines without truncating and blocks excess submission', async () => {
  const view = await render(TextareaForm);
  const field = view.getByRole('textbox', { name: fieldName('Note') });
  const node = nativeTextarea(field.element());
  const model = view.getByRole('status', { name: 'Model' });
  const submitted = view.getByRole('status', { name: 'Submitted' });
  const submit = view.getByRole('button', { name: 'Submit' });
  const assertive = view.container.querySelector('[aria-live="assertive"]');
  const polite = view.container.querySelector('[aria-live="polite"]');
  expect(assertive).toBeEmptyDOMElement();
  expect(polite).toBeEmptyDOMElement();
  expect(node.maxLength).toBe(-1);
  await expect.element(field).toHaveValue('初期\n入力');
  await expect.element(view.getByText('5 / 5')).toBeVisible();
  await userEvent.tab();
  await expect.element(field).toHaveFocus();
  await expect.element(field).toHaveStyle({ outlineWidth: '4px' });

  const excess = '😀\n入力語';
  await field.fill(excess);
  await expect.element(field).toHaveValue(excess);
  await expect.element(model).toHaveTextContent(JSON.stringify(excess));
  const count = view.getByText('6 / 5', { exact: false });
  await expect.element(count).toHaveAttribute('data-exceeded', 'true');
  await expect.element(count).toHaveStyle({ color: 'rgb(236, 0, 0)' });
  await expect.element(view.getByText('1文字超過しています。')).toBeVisible();
  await expect
    .element(field)
    .toHaveAccessibleDescription('1文字超過しています。 Use several lines.');
  await expect.element(field).toHaveAttribute('aria-invalid', 'true');
  expect(node.validationMessage).toBe('1文字超過しています。');
  await expect.poll(() => assertive?.textContent).toBe('1文字超過');
  await submit.click();
  await expect.element(submitted).toBeEmptyDOMElement();

  const corrected = '😀\n入';
  await field.fill(corrected);
  await expect.element(view.getByText('4 / 5', { exact: false })).toBeVisible();
  await expect.element(field).toHaveAccessibleDescription('Use several lines.');
  await expect.element(field).not.toHaveAttribute('aria-invalid');
  expect(node.validity.valid).toBe(true);
  expect(polite).toBeEmptyDOMElement();
  await expect.poll(() => polite?.textContent, { timeout: 2500 }).toBe('残り1文字');
  expect(assertive).toBeEmptyDOMElement();
  await submit.click();
  await expect.element(submitted).toHaveTextContent(JSON.stringify([['note', corrected]]));

  await view.getByRole('button', { name: 'Set from parent' }).click();
  await expect.element(field).toHaveValue('親から\n設定');
  await expect.element(field).toHaveFocus();
  await view.getByRole('button', { name: 'Reset model' }).click();
  await expect.element(field).toHaveValue('初期\n入力');
  await expect.element(model).toHaveTextContent(JSON.stringify('初期\n入力'));
  expect(field.element()).toBe(node);
  expect(node.validity.valid).toBe(true);
});

test('Textarea preserves native defaults with only an update listener', async () => {
  const onUpdate = vi.fn();
  const form = document.createElement('form');
  form.id = 'listener-only-textarea-form';
  document.body.append(form);
  try {
    const view = await render<typeof Textarea>(Textarea, {
      props: { label: 'Note', defaultValue: 'first\nline', 'onUpdate:modelValue': onUpdate },
      attrs: { form: form.id, name: 'note' },
    });
    const field = view.getByRole('textbox', { name: fieldName('Note') });
    const node = nativeTextarea(field.element());
    expect(node.defaultValue).toBe('first\nline');
    await expect.element(field).toHaveValue('first\nline');
    await view.rerender({ defaultValue: 'new\nline' });
    await expect.element(field).toHaveValue('new\nline');
    expect(onUpdate).not.toHaveBeenCalled();
    await field.fill('edited');
    expect(onUpdate).toHaveBeenCalledExactlyOnceWith('edited');
    await view.rerender({ defaultValue: 'reset\nline', modelModifiers: { trim: true } });
    expect(field.element()).toBe(node);
    expect(node.form).toBe(form);
    expect(node.defaultValue).toBe('reset\nline');
    await expect.element(field).toHaveValue('edited');
    const settled = afterNativeReset(form);
    form.reset();
    expect(new FormData(form).get('note')).toBe('reset\nline');
    await settled;
    expect(onUpdate).toHaveBeenCalledTimes(1);
  } finally {
    form.remove();
  }
});

test.each([
  { binding: 'listener only with the empty default', controlled: false, baseline: '' },
  { binding: 'listener only with a native default', controlled: false, baseline: 'native\nline' },
  { binding: 'an explicit undefined model', controlled: true, baseline: 'native\nline' },
  {
    binding: 'an explicit undefined model declining a trimmed whitespace default',
    controlled: true,
    baseline: ' \n ',
    trim: true,
  },
])('Textarea preserves reset authority with $binding', async ({ controlled, baseline, trim }) => {
  const onUpdate = vi.fn();
  const view = await render({
    setup: () => () =>
      h('form', [
        h(Textarea, {
          label: 'Note',
          name: 'note',
          'onUpdate:modelValue': onUpdate,
          ...(controlled ? { modelValue: undefined } : {}),
          ...(trim ? { modelModifiers: { trim }, required: true } : {}),
        }),
      ]),
  });
  const field = view.getByRole('textbox', { name: fieldName('Note') });
  const node = nativeTextarea(field.element());
  const form = node.form;
  if (!form) throw new Error('Expected a textarea form');
  expect(node.defaultValue).toBe('');
  await field.fill('edited');
  expect(onUpdate).toHaveBeenCalledExactlyOnceWith('edited');
  await expect.element(field).toHaveValue(controlled ? '' : 'edited');
  onUpdate.mockClear();

  node.defaultValue = baseline;
  for (let reset = 0; reset < 2; reset++) {
    const settled = afterNativeReset(form);
    form.reset();
    expect(node.value).toBe(baseline);
    expect(new FormData(form).get('note')).toBe(baseline);
    if (trim) expect(node.validity.valueMissing).toBe(false);
    await settled;
    const expected = controlled ? '' : baseline;
    expect(node.defaultValue).toBe(baseline);
    expect(node.value).toBe(expected);
    expect(new FormData(form).get('note')).toBe(expected);
    if (trim) {
      expect(node.validity.valueMissing).toBe(true);
      expect(form.checkValidity()).toBe(false);
    }
  }
  const payload = trim ? baseline.trim() : baseline;
  expect(onUpdate.mock.calls).toEqual(controlled ? [[payload], [payload]] : []);
});

test.each(['one-way prop', 'declined write'] as const)(
  'Textarea restores the owner value, FormData, count and validity after a %s',
  async (binding) => {
    const model = shallowRef('abc');
    const onUpdate = vi.fn();
    const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
    const onInput = vi.fn<(event: Event) => void>();
    const supportText = shallowRef('Original');
    const view = await render({
      setup: () => () =>
        h('form', { onSubmit }, [
          h(Textarea, {
            label: 'Note',
            name: 'note',
            modelValue: model.value,
            characterLimit: 3,
            supportText: supportText.value,
            onInput,
            ...(binding === 'declined write' ? { 'onUpdate:modelValue': onUpdate } : {}),
          }),
          h('button', { type: 'submit' }, 'Submit'),
        ]),
    });
    const field = view.getByRole('textbox', { name: fieldName('Note') });
    const node = nativeTextarea(field.element());
    const form = node.form;
    if (!form) throw new Error('Expected a textarea form');
    const submit = view.getByRole('button', { name: 'Submit' });
    await field.click();
    await userEvent.keyboard('{End}d');
    await expect.element(field).toHaveValue('abc');
    expect(new FormData(form).get('note')).toBe('abc');
    expect(node.validity.valid).toBe(true);
    await expect.element(field).toHaveFocus();
    await expect.element(view.getByText('3 / 3', { exact: false })).toBeVisible();
    supportText.value = 'Updated';
    await expect.element(field).toHaveAccessibleDescription('Updated');
    await submit.click();
    expect(onSubmit).toHaveBeenCalledTimes(1);

    model.value = 'abcde';
    await expect.element(field).toHaveValue('abcde');
    await field.fill('a');
    await expect.element(field).toHaveValue('abcde');
    expect(new FormData(form).get('note')).toBe('abcde');
    expect(node.validationMessage).toBe('2文字超過しています。');
    await expect.element(view.getByText('5 / 3', { exact: false })).toBeVisible();
    await expect.element(field).toHaveAccessibleDescription('2文字超過しています。 Updated');
    await submit.click();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onUpdate.mock.calls).toEqual(binding === 'declined write' ? [['abcd'], ['a']] : []);
    expect(onInput.mock.calls.map(([event]) => event.isTrusted)).toEqual([true, true]);
  },
);

test.each(['accepts', 'transforms'] as const)(
  'Textarea uses the committed DOM when the owner %s a keyboard edit',
  async (binding) => {
    const model = shallowRef('ab');
    const onUpdate = vi.fn((value: string) => {
      model.value = binding === 'accepts' ? value : value.toUpperCase().slice(0, 2);
    });
    const view = await render({
      setup: () => () =>
        h('form', [
          h(Textarea, {
            label: 'Note',
            name: 'note',
            characterLimit: 2,
            modelValue: model.value,
            'onUpdate:modelValue': onUpdate,
          }),
        ]),
    });
    const field = view.getByRole('textbox', { name: fieldName('Note') });
    const node = nativeTextarea(field.element());
    const form = node.form;
    if (!form) throw new Error('Expected a textarea form');
    await field.click();
    node.setSelectionRange(1, 1);
    await userEvent.keyboard('x');
    const accepted = binding === 'accepts';
    const expected = accepted ? 'axb' : 'AX';
    expect(onUpdate).toHaveBeenCalledExactlyOnceWith('axb');
    expect(model.value).toBe(expected);
    expect(node.value).toBe(expected);
    expect(new FormData(form).get('note')).toBe(expected);
    expect(node.validationMessage).toBe(accepted ? '1文字超過しています。' : '');
    if (accepted) expect(node.selectionStart).toBe(2);
    await expect.element(view.getByText(`${expected.length} / 2`, { exact: false })).toBeVisible();
  },
);

test.each(['declines', 'accepts'] as const)(
  'Textarea preserves native required validity when an undefined owner %s a trimmed space',
  async (binding) => {
    const model = shallowRef<string | undefined>(undefined);
    const accepted = binding === 'accepts';
    const onUpdate = vi.fn((value: string) => {
      if (accepted) model.value = value;
    });
    const onInput = vi.fn<(value: string, trusted: boolean) => void>();
    const view = await render({
      setup: () => () =>
        h('form', [
          h(Textarea, {
            label: 'Note',
            name: 'note',
            modelValue: model.value,
            modelModifiers: { trim: true },
            characterLimit: 2,
            required: true,
            'onUpdate:modelValue': onUpdate,
            onInput: (event: Event) => {
              if (event.target instanceof HTMLTextAreaElement)
                onInput(event.target.value, event.isTrusted);
            },
          }),
        ]),
    });
    const field = view.getByRole('textbox', { name: fieldName('Note') });
    const node = nativeTextarea(field.element());
    const form = node.form;
    if (!form) throw new Error('Expected a textarea form');
    await field.click();
    await userEvent.keyboard(' ');

    const expected = accepted ? ' ' : '';
    await expect.element(field).toHaveValue(expected);
    await expect.element(field).toHaveFocus();
    expect(model.value).toBe(accepted ? '' : undefined);
    expect(onUpdate).toHaveBeenCalledExactlyOnceWith('');
    expect(onInput).toHaveBeenCalledExactlyOnceWith(' ', true);
    expect(new FormData(form).get('note')).toBe(expected);
    expect(node.validity.valueMissing).toBe(!accepted);
    expect(form.checkValidity()).toBe(accepted);
    await expect.element(view.getByText(`${expected.length} / 2`, { exact: false })).toBeVisible();

    await userEvent.tab();
    await expect.element(field).toHaveValue('');
    expect(new FormData(form).get('note')).toBe('');
    expect(node.validity.valueMissing).toBe(true);
    await expect.element(view.getByText('0 / 2', { exact: false })).toBeVisible();
    expect(onUpdate).toHaveBeenCalledExactlyOnceWith('');
  },
);

test.each(['accepts', 'declines'] as const)(
  'Textarea lets the parent form read a trusted keyboard draft before it %s the edit',
  async (binding) => {
    const model = shallowRef('ab');
    const accepted = binding === 'accepts';
    const onUpdate = vi.fn();
    const onFormInput = vi.fn((event: Event) => {
      if (!(event.target instanceof HTMLTextAreaElement)) throw new Error('Expected a textarea');
      const draft = event.target.value;
      if (accepted) model.value = draft;
      return { draft, trusted: event.isTrusted, phase: event.eventPhase };
    });
    const view = await render({
      setup: () => () =>
        h('form', { onInput: onFormInput }, [
          h(Textarea, {
            label: 'Note',
            name: 'note',
            modelValue: model.value,
            characterLimit: 2,
            'onUpdate:modelValue': onUpdate,
          }),
        ]),
    });
    const field = view.getByRole('textbox', { name: fieldName('Note') });
    const node = nativeTextarea(field.element());
    const form = node.form;
    if (!form) throw new Error('Expected a textarea form');
    await field.click();
    await userEvent.keyboard('{End}x');

    expect(onUpdate).toHaveBeenCalledExactlyOnceWith('abx');
    expect(onFormInput).toHaveBeenCalledTimes(1);
    expect(onFormInput).toHaveReturnedWith({
      draft: 'abx',
      trusted: true,
      phase: Event.BUBBLING_PHASE,
    });
    const expected = accepted ? 'abx' : 'ab';
    expect(model.value).toBe(expected);
    await expect.element(field).toHaveValue(expected);
    expect(new FormData(form).get('note')).toBe(expected);
    expect(form.checkValidity()).toBe(!accepted);
    expect(node.validationMessage).toBe(accepted ? '1文字超過しています。' : '');
    await expect.element(view.getByText(`${expected.length} / 2`, { exact: false })).toBeVisible();
  },
);

test.each(['accepts', 'declines', 'transforms'] as const)(
  'Textarea honors a trimmed edit when its native input listener %s it',
  async (binding) => {
    const model = shallowRef('initial');
    const onUpdate = vi.fn();
    const view = await render({
      setup: () => () =>
        h(Textarea, {
          label: 'Note',
          modelValue: model.value,
          modelModifiers: { trim: true },
          'onUpdate:modelValue': onUpdate,
          onInput: (event: Event) => {
            if (binding === 'accepts' && event.target instanceof HTMLTextAreaElement) {
              model.value = event.target.value.trim();
            } else if (binding === 'transforms') {
              model.value = ' owner ';
            }
          },
        }),
    });
    const field = view.getByRole('textbox', { name: fieldName('Note') });
    await field.fill(' changed ');
    const owner =
      binding === 'accepts' ? 'changed' : binding === 'declines' ? 'initial' : ' owner ';
    expect(model.value).toBe(owner);
    await expect.element(field).toHaveValue(binding === 'accepts' ? ' changed ' : owner);
    await userEvent.tab();
    await expect.element(field).toHaveValue(owner);
    expect(onUpdate).toHaveBeenCalledExactlyOnceWith('changed');
  },
);

test.each(['uncanceled', 'canceled too late'] as const)(
  'Textarea syncs v-model, FormData, counter and validity on reassociated native reset (%s)',
  async (resetTiming) => {
    const onModelUpdate = vi.fn();
    const primary = document.createElement('form');
    const alternate = document.createElement('form');
    primary.id = 'primary-textarea-form';
    alternate.id = 'alternate-textarea-form';
    document.body.append(primary, alternate);
    try {
      const view = await render(TextareaForm, { props: { onModelUpdate } });
      const field = view.getByRole('textbox', { name: fieldName('Note') });
      const node = nativeTextarea(field.element());
      const model = view.getByRole('status', { name: 'Model' });
      node.setAttribute('form', primary.id);
      expect(primary.contains(node)).toBe(false);
      expect(node.form).toBe(primary);
      await field.fill('changed');
      expect(node.defaultValue).toBe('');
      expect(node.validity.customError).toBe(true);
      expect(model.element().textContent).toBe('"changed"');
      onModelUpdate.mockClear();
      const onEdit = vi.fn();
      node.addEventListener('input', onEdit);
      node.addEventListener('change', onEdit);

      node.setAttribute('form', alternate.id);
      expect(node.form).toBe(alternate);
      const formerOwner = afterNativeReset(primary);
      primary.reset();
      await formerOwner;
      expect(node.value).toBe('changed');
      expect(onModelUpdate).not.toHaveBeenCalled();

      alternate.addEventListener('reset', (event) => event.preventDefault(), { once: true });
      const canceled = afterNativeReset(alternate);
      alternate.reset();
      await canceled;
      expect(node.value).toBe('changed');
      expect(model.element().textContent).toBe('"changed"');
      expect(node.validity.customError).toBe(true);
      expect(onModelUpdate).not.toHaveBeenCalled();

      if (resetTiming === 'canceled too late') {
        // Script-invoked reset has completed when a later microtask attempts cancellation.
        alternate.addEventListener(
          'reset',
          (event) => queueMicrotask(() => event.preventDefault()),
          {
            once: true,
          },
        );
      }
      const settled = afterNativeReset(alternate);
      alternate.reset();
      expect(node.value).toBe('');
      expect(new FormData(alternate).get('note')).toBe('');
      expect(onModelUpdate).not.toHaveBeenCalled();
      await settled;
      expect(onModelUpdate).toHaveBeenCalledExactlyOnceWith('');
      expect(model.element().textContent).toBe('""');
      await expect.element(view.getByText('0 / 5', { exact: false })).toBeVisible();
      expect(node.validity.customError).toBe(false);
      expect(node.validity.valueMissing).toBe(true);
      expect(field.element()).toBe(node);
      expect(new FormData(primary).has('note')).toBe(false);
      expect(new FormData(alternate).get('note')).toBe('');
      expect(onEdit).not.toHaveBeenCalled();

      const repeated = afterNativeReset(alternate);
      alternate.reset();
      await repeated;
      expect(onModelUpdate).toHaveBeenCalledExactlyOnceWith('');

      // A successful reset stays clean when the bound value follows the native baseline.
      node.defaultValue = 'native baseline';
      expect(node.value).toBe('native baseline');
    } finally {
      primary.remove();
      alternate.remove();
    }
  },
);

test.each([
  { binding: 'v-model', listener: 'update:modelValue', trim: false, edit: 'changed', baseline: '' },
  {
    binding: 'v-model.trim',
    listener: 'update:modelValue',
    trim: true,
    edit: ' changed\nline ',
    baseline: ' a\nb ',
  },
  { binding: 'v-model', listener: 'native input', trim: false, edit: 'changed', baseline: '' },
])(
  'Textarea $binding does not replay the edit echo after a reset inside its $listener listener',
  async ({ listener, trim, edit, baseline }) => {
    const form = document.createElement('form');
    form.id = 'reset-during-textarea-edit';
    document.body.append(form);
    try {
      const onModelUpdate = vi.fn<(value: string) => void>();
      const onNativeInput = vi.fn<() => void>();
      const view = await render(TextareaForm, { props: { trim, onModelUpdate, onNativeInput } });
      const field = view.getByRole('textbox', { name: fieldName('Note') });
      const node = nativeTextarea(field.element());
      const model = view.getByRole('status', { name: 'Model' });
      const editPayload = trim ? edit.trim() : edit;
      const resetPayload = trim ? baseline.trim() : baseline;
      const beforeReset = vi.fn();
      const afterReset = vi.fn();
      const afterEcho = vi.fn();
      node.setAttribute('form', form.id);
      node.defaultValue = baseline;
      expect(node.form).toBe(form);
      const resetListener = listener === 'native input' ? onNativeInput : onModelUpdate;
      resetListener.mockImplementationOnce(() => {
        beforeReset(node.value, node.validity.customError);
        form.reset();
        afterReset(node.value, new FormData(form).get('note'));
        void nextTick(() => afterEcho(node.value, model.element().textContent));
      });
      const settled = afterNativeReset(form);
      if (trim) {
        // Exercise the precise raw input and trimmed echo in one event.
        node.focus();
        node.value = edit;
        node.dispatchEvent(new InputEvent('input', { bubbles: true }));
      } else {
        await field.fill(edit);
      }
      await settled;
      expect(beforeReset).toHaveBeenCalledExactlyOnceWith(edit, true);
      expect(afterReset).toHaveBeenCalledExactlyOnceWith(baseline, baseline);
      expect(afterEcho).toHaveBeenCalledExactlyOnceWith(baseline, JSON.stringify(editPayload));
      expect(onModelUpdate.mock.calls).toEqual([[editPayload], [resetPayload]]);
      expect(model.element().textContent).toBe(JSON.stringify(resetPayload));
      expect(node.value).toBe(baseline);
      expect(new FormData(form).get('note')).toBe(baseline);
      await expect
        .element(view.getByText(`${baseline.length} / 5`, { exact: false }))
        .toBeVisible();
      expect(node.validity.customError).toBe(false);
      expect(node.validity.valueMissing).toBe(baseline === '');
      node.defaultValue = 'next native default';
      expect(node.value).toBe('next native default');
    } finally {
      form.remove();
    }
  },
);

test.each(['cancellation', 'a newer parent write'] as const)(
  'Textarea honors %s when a reset interrupts a v-model edit',
  async (outcome) => {
    const onModelUpdate = vi.fn<(value: string) => void>();
    const view = await render(TextareaForm, { props: { onModelUpdate } });
    const field = view.getByRole('textbox', { name: fieldName('Note') });
    const node = nativeTextarea(field.element());
    const model = view.getByRole('status', { name: 'Model' });
    const form = document.createElement('form');
    form.id = 'textarea-interrupted-edit-form';
    view.container.append(form);
    node.setAttribute('form', form.id);
    const setFromParent = view.getByRole('button', { name: 'Set from parent' }).element();
    if (!(setFromParent instanceof HTMLButtonElement)) throw new Error('Expected a button');
    form.addEventListener(
      'reset',
      (event) => {
        if (outcome === 'cancellation') event.preventDefault();
        else setFromParent.click();
      },
      { once: true },
    );
    const afterReset = vi.fn();
    onModelUpdate.mockImplementationOnce(() => {
      form.reset();
      afterReset(node.value, new FormData(form).get('note'));
    });
    const settled = afterNativeReset(form);
    await field.fill('changed');
    await settled;
    const canceled = outcome === 'cancellation';
    const nativeValue = canceled ? 'changed' : '';
    const expected = canceled ? 'changed' : '親から\n設定';
    expect(afterReset).toHaveBeenCalledExactlyOnceWith(nativeValue, nativeValue);
    expect(onModelUpdate).toHaveBeenCalledExactlyOnceWith('changed');
    expect(model.element().textContent).toBe(JSON.stringify(expected));
    expect(node.value).toBe(expected);
    expect(new FormData(form).get('note')).toBe(expected);
    await expect.element(view.getByText(`${expected.length} / 5`, { exact: false })).toBeVisible();
    expect(node.validity.customError).toBe(true);
  },
);

test('Textarea v-model.trim reads the trusted reset and preserves the native baseline', async () => {
  const onModelUpdate = vi.fn();
  const view = await render(TextareaForm, { props: { trim: true, onModelUpdate } });
  const field = view.getByRole('textbox', { name: fieldName('Note') });
  const node = nativeTextarea(field.element());
  const model = view.getByRole('status', { name: 'Model' });
  const form = document.createElement('form');
  form.id = 'trim-textarea-form';
  const reset = document.createElement('button');
  reset.type = 'reset';
  reset.textContent = 'Native reset';
  form.append(reset);
  view.container.append(form);
  node.setAttribute('form', form.id);
  await field.fill('edited');
  node.defaultValue = ' a\nb ';
  onModelUpdate.mockClear();
  const duringReset = vi.fn(() => {
    expect(node.value).toBe('edited');
    expect(onModelUpdate).not.toHaveBeenCalled();
  });
  const resetButton = view.getByRole('button', { name: 'Native reset' });
  form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  const canceled = afterNativeReset(form);
  await resetButton.click();
  await canceled;
  expect(node.value).toBe('edited');
  expect(onModelUpdate).not.toHaveBeenCalled();

  form.addEventListener('reset', duringReset, { once: true });
  await resetButton.click();
  await expect.element(model).toHaveTextContent(JSON.stringify('a\nb'));
  expect(duringReset).toHaveBeenCalledTimes(1);
  expect(onModelUpdate).toHaveBeenCalledExactlyOnceWith('a\nb');
  expect(node.defaultValue).toBe(' a\nb ');
  expect(node.value).toBe(node.defaultValue);
  expect(new FormData(form).get('note')).toBe(node.defaultValue);
  await expect.element(view.getByText('5 / 5', { exact: false })).toBeVisible();
});

test.each(['one-way', 'declines', 'changes on reset', 'changes on update'] as const)(
  'Textarea keeps the authoritative parent value when it %s',
  async (binding) => {
    const model = shallowRef('kept');
    const onUpdate = vi.fn((value: string) => {
      if (binding === 'changes on update' && value === '') model.value = 'new owner value';
    });
    const view = await render({
      setup: () => () =>
        h('form', [
          h(Textarea, {
            label: 'Note',
            name: 'note',
            modelValue: model.value,
            characterLimit: 5,
            ...(binding === 'one-way' ? {} : { 'onUpdate:modelValue': onUpdate }),
          }),
        ]),
    });
    const field = view.getByRole('textbox', { name: fieldName('Note') });
    const node = nativeTextarea(field.element());
    const form = node.form;
    if (!form) throw new Error('Expected a textarea form');
    await field.fill('edited');
    expect(model.value).toBe('kept');
    await expect.element(field).toHaveValue('kept');
    expect(onUpdate.mock.calls).toEqual(binding === 'one-way' ? [] : [['edited']]);
    onUpdate.mockClear();
    if (binding === 'changes on reset') {
      form.addEventListener('reset', () => (model.value = 'new owner value'), { once: true });
    }
    const settled = afterNativeReset(form);
    form.reset();
    expect(node.value).toBe('');
    expect(onUpdate).not.toHaveBeenCalled();
    await settled;
    expect(onUpdate.mock.calls).toEqual(
      binding === 'declines' || binding === 'changes on update' ? [['']] : [],
    );
    const expected = binding.startsWith('changes') ? 'new owner value' : 'kept';
    expect(model.value).toBe(expected);
    expect(node.value).toBe(expected);
    expect(new FormData(form).get('note')).toBe(expected);
    await expect.element(view.getByText(`${expected.length} / 5`, { exact: false })).toBeVisible();
    expect(node.validity.customError).toBe(expected.length > 5);
  },
);

test.each(['reset during edit', 'edit after reset'] as const)(
  'Textarea restores the owner when it declines a %s in the same turn',
  async (order) => {
    const onUpdate = vi.fn();
    const view = await render({
      setup: () => () =>
        h('form', [
          h(Textarea, {
            label: 'Note',
            name: 'note',
            modelValue: 'kept',
            characterLimit: 4,
            required: true,
            'onUpdate:modelValue': onUpdate,
          }),
        ]),
    });
    const field = view.getByRole('textbox', { name: fieldName('Note') });
    const node = nativeTextarea(field.element());
    const form = node.form;
    if (!form) throw new Error('Expected a textarea form');
    const settled = afterNativeReset(form);
    if (order === 'reset during edit') {
      onUpdate.mockImplementationOnce(() => {
        form.reset();
        expect(node.value).toBe('');
      });
      await field.fill('attempt');
    } else {
      form.reset();
      // Dispatch before yielding so the new edit supersedes the reset in the same turn.
      node.value = 'attempt';
      node.dispatchEvent(new InputEvent('input', { bubbles: true }));
    }
    await settled;
    expect(onUpdate.mock.calls).toEqual(
      order === 'reset during edit' ? [['attempt'], ['']] : [['attempt']],
    );
    expect(node.value).toBe('kept');
    expect(new FormData(form).get('note')).toBe('kept');
    expect(node.validity.valid).toBe(true);
    await expect.element(view.getByText('4 / 4', { exact: false })).toBeVisible();
  },
);

test('Textarea gives subsequent input and composition priority over a pending native reset', async () => {
  const onModelUpdate = vi.fn();
  const form = document.createElement('form');
  form.id = 'editing-reset-textarea-form';
  document.body.append(form);
  try {
    const view = await render(TextareaForm, { props: { onModelUpdate } });
    const field = view.getByRole('textbox', { name: fieldName('Note') });
    const node = nativeTextarea(field.element());
    const model = view.getByRole('status', { name: 'Model' });
    node.setAttribute('form', form.id);
    const input = afterNativeReset(form);
    form.reset();
    node.value = 'next';
    node.dispatchEvent(new InputEvent('input', { bubbles: true }));
    await input;
    expect(onModelUpdate).toHaveBeenCalledExactlyOnceWith('next');
    expect(model.element().textContent).toBe('"next"');

    onModelUpdate.mockClear();
    const composition = afterNativeReset(form);
    form.reset();
    node.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    node.value = 'とうきょう';
    node.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
    await composition;
    expect(onModelUpdate).not.toHaveBeenCalled();
    expect(model.element().textContent).toBe('"next"');
    await expect.element(view.getByText('4 / 5', { exact: false })).toBeVisible();
    node.value = '東京';
    node.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
    await nextTick();
    expect(onModelUpdate).toHaveBeenCalledExactlyOnceWith('東京');
    expect(model.element().textContent).toBe('"東京"');
    expect(new FormData(form).get('note')).toBe('東京');
    await expect.element(view.getByText('2 / 5', { exact: false })).toBeVisible();
  } finally {
    form.remove();
  }
});

test('Textarea counts native multiline normalization without rewriting the parent model', async () => {
  const model = shallowRef('abcd');
  const onUpdate = vi.fn();
  const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
  const view = await render({
    setup: () => () =>
      h('form', { onSubmit }, [
        h(Textarea, {
          label: 'Note',
          name: 'note',
          characterLimit: 3,
          modelValue: model.value,
          'onUpdate:modelValue': onUpdate,
        }),
        h('button', { type: 'submit' }, 'Submit'),
      ]),
  });
  const field = view.getByRole('textbox', { name: fieldName('Note') });
  const node = nativeTextarea(field.element());
  expect(node.validationMessage).toBe('1文字超過しています。');
  model.value = 'a\r\nb';
  await expect.element(field).toHaveValue('a\nb');
  await expect.element(view.getByText('3 / 3', { exact: false })).toBeVisible();
  await expect.element(field).not.toHaveAttribute('aria-invalid');
  expect(node.validity.valid).toBe(true);
  expect(model.value).toBe('a\r\nb');
  expect(onUpdate).not.toHaveBeenCalled();
  await view.getByRole('button', { name: 'Submit' }).click();
  expect(onSubmit).toHaveBeenCalledTimes(1);
  expect(node.form && [...new FormData(node.form)]).toEqual([['note', 'a\nb']]);
});

test('Textarea counter preserves consumer validity and gives explicit error text precedence', async () => {
  const view = await render(Textarea, {
    props: { label: 'Note', characterLimit: 3, modelValue: '123', errorText: 'Review your note.' },
  });
  const field = view.getByRole('textbox', { name: fieldName('Note') });
  const node = nativeTextarea(field.element());
  node.setCustomValidity('Consumer error');
  await view.rerender({ modelValue: '1234' });
  await expect.element(field).toHaveAccessibleDescription('Review your note.');
  expect(node.validationMessage).toBe('Consumer error');
  node.setCustomValidity('');
  await view.rerender({ errorText: '' });
  expect(node.value).toBe('1234');
  await expect.element(field).toHaveAccessibleDescription('1文字超過しています。');
  expect(node.validationMessage).toBe('1文字超過しています。');
  expect(node.checkValidity()).toBe(false);
  await view.rerender({ modelValue: '12345' });
  await expect.element(field).toHaveAccessibleDescription('2文字超過しています。');
  expect(node.validationMessage).toBe('2文字超過しています。');
  await view.rerender({ characterLimit: 5 });
  await expect.element(field).not.toHaveAttribute('aria-invalid');
  expect(node.validity.customError).toBe(false);
  await view.rerender({ characterLimit: 3 });
  expect(node.validationMessage).toBe('2文字超過しています。');
  node.setCustomValidity('New consumer error');
  await view.rerender({ modelValue: '123' });
  expect(node.validationMessage).toBe('New consumer error');
});

test('Textarea reconciles validity after a disabled fieldset without clearing a consumer error', async () => {
  const disabled = shallowRef(false);
  const value = shallowRef('abcd');
  const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
  const view = await render({
    setup: () => () =>
      h('form', { onSubmit }, [
        h('fieldset', { disabled: disabled.value }, [
          h(Textarea, { label: 'Note', name: 'note', characterLimit: 3, modelValue: value.value }),
        ]),
        h('button', { type: 'submit' }, 'Submit'),
      ]),
  });
  const field = view.getByRole('textbox', { name: fieldName('Note') });
  const node = nativeTextarea(field.element());
  const submit = view.getByRole('button', { name: 'Submit' });
  expect(node.validationMessage).toBe('1文字超過しています。');
  disabled.value = true;
  await expect.element(field).toBeDisabled();
  value.value = 'abc';
  await expect.element(field).toHaveValue('abc');
  expect(node.willValidate).toBe(false);
  disabled.value = false;
  await expect.poll(() => node.validity.valid).toBe(true);
  await submit.click();
  expect(onSubmit).toHaveBeenCalledTimes(1);

  value.value = 'abcd';
  await expect.poll(() => node.validationMessage).toBe('1文字超過しています。');
  disabled.value = true;
  await expect.element(field).toBeDisabled();
  node.setCustomValidity('Consumer error while disabled');
  value.value = 'abc';
  await expect.element(field).toHaveValue('abc');
  disabled.value = false;
  await expect.element(field).toBeEnabled();
  expect(node.validationMessage).toBe('Consumer error while disabled');
  await submit.click();
  expect(onSubmit).toHaveBeenCalledTimes(1);
});

test('Textarea replaces an announced excess when only the limit changes', async () => {
  const view = await render(Textarea, {
    props: { label: 'Note', characterLimit: 3, modelValue: 'abc' },
  });
  const field = view.getByRole('textbox', { name: fieldName('Note') });
  const node = nativeTextarea(field.element());
  const assertive = view.container.querySelector('[aria-live="assertive"]');
  const polite = view.container.querySelector('[aria-live="polite"]');
  await view.rerender({ modelValue: 'abcd' });
  await expect.poll(() => assertive?.textContent).toBe('1文字超過');
  await view.rerender({ characterLimit: 5 });
  await expect.element(view.getByText('4 / 5', { exact: false })).toBeVisible();
  expect(node.value).toBe('abcd');
  expect(node.validity.valid).toBe(true);
  expect(assertive).toBeEmptyDOMElement();
  await expect.poll(() => polite?.textContent, { timeout: 2500 }).toBe('残り1文字');
});

test.each([
  { binding: 'v-model', trim: false },
  { binding: 'v-model.trim', trim: true },
])('Textarea $binding freezes the counter until compositionend or change', async ({ trim }) => {
  const view = await render(TextareaForm, { props: { startEmpty: true, trim } });
  const field = view.getByRole('textbox', { name: fieldName('Note') });
  const node = nativeTextarea(field.element());
  const model = view.getByRole('status', { name: 'Model' });
  const assertive = view.container.querySelector('[aria-live="assertive"]');
  await field.click();
  for (const [previous, previousCount, draft, committed, end] of [
    [null, 0, 'とうきょうと', '東京都\n住所', 'compositionend'],
    ['東京都\n住所', 6, 'じゅうしょ', '住所\n変更', 'change'],
  ] as const) {
    node.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    node.value = draft;
    node.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
    await expect.element(model).toHaveTextContent(JSON.stringify(previous));
    await expect.element(view.getByText(`${previousCount} / 5`, { exact: false })).toBeVisible();
    expect(node.value).toBe(draft);
    expect(node.validity.customError).toBe(previousCount > 5);
    if (previous === null) expect(assertive).toBeEmptyDOMElement();
    node.value = committed;
    node.dispatchEvent(new Event(end, { bubbles: true }));
    await expect.element(model).toHaveTextContent(JSON.stringify(committed));
    expect(field.element()).toBe(node);
    await expect.element(field).toHaveFocus();
    expect(node.validity.customError).toBe(committed.length > 5);
    if (previous === null) await expect.poll(() => assertive?.textContent).toBe('1文字超過');
  }
});

test('Textarea v-model.trim normalizes the DOM on change without losing inner line breaks', async () => {
  const view = await render(TextareaForm, { props: { trim: true } });
  const field = view.getByRole('textbox', { name: fieldName('Note') });
  const node = nativeTextarea(field.element());
  const model = view.getByRole('status', { name: 'Model' });
  const submitted = view.getByRole('status', { name: 'Submitted' });
  await field.fill('初期\n入力 ');
  await expect.element(field).toHaveValue('初期\n入力 ');
  await expect.element(model).toHaveTextContent(JSON.stringify('初期\n入力'));
  await expect.element(view.getByText('6 / 5', { exact: false })).toBeVisible();
  expect(node.validationMessage).toBe('1文字超過しています。');
  if (!node.form) throw new Error('Expected the trim example form');
  node.form.requestSubmit();
  await expect.element(submitted).toBeEmptyDOMElement();
  await userEvent.tab();
  await expect.element(field).toHaveValue('初期\n入力');
  expect(node.validity.valid).toBe(true);
  await view.getByRole('button', { name: 'Submit' }).click();
  await expect.element(submitted).toHaveTextContent(JSON.stringify([['note', '初期\n入力']]));
  await expect.element(field).not.toHaveAttribute('modelmodifiers');
});

test('Textarea example submits multiline text and excludes the disabled native field', async () => {
  const view = await render(Example);
  const field = view.getByRole('textbox', { name: '問い合わせ内容（100文字以内）' });
  const disabled = view.getByRole('textbox', { name: fieldName('追加の連絡事項') });
  const note = nativeTextarea(field.element());
  const followup = nativeTextarea(disabled.element());
  const submit = view.getByRole('button', { name: '送信' });
  expect(note.rows).toBe(4);
  expect(followup.rows).toBe(2);
  await expect
    .element(field)
    .toHaveAccessibleDescription('個人を特定できる情報は記入しないでください。');
  await expect.element(disabled).toBeDisabled();
  await expect.element(disabled).toHaveAccessibleDescription('追加受付の期間外です。');
  const lineBreaks = '転居\n届出';
  await field.fill(lineBreaks);
  followup.focus();
  await expect.element(field).toHaveFocus();
  await userEvent.tab();
  await expect.element(submit).toHaveFocus();
  await disabled.click({ force: true });
  await userEvent.keyboard('attempt');
  await expect.element(disabled).not.toHaveFocus();
  await expect.element(disabled).toHaveValue('受付済み\n担当者が確認中です。');
  if (!note.form) throw new Error('Expected the example form');
  expect([...new FormData(note.form)]).toEqual([['note', lineBreaks]]);
  await submit.click();
  expect(view.getByRole('status').element().textContent).toBe(`送信内容: ${lineBreaks}`);
});
