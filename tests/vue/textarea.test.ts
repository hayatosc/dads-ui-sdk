import { expect, expectTypeOf, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { h, shallowRef } from 'vue';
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
