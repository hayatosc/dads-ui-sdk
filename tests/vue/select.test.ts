import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { h } from 'vue';
import { render } from 'vitest-browser-vue';
import { Select } from '@dads-ui/vue/select';
import Example from '../../apps/docs/src/examples/vue/select.vue';
import { fieldName } from './field-name';

function nativeSelect(element: Element) {
  if (!(element instanceof HTMLSelectElement)) throw new Error('Expected a native select');
  return element;
}

const options = () => [h('option', 'Online'), h('option', 'Counter')];

test('Select forwards native attrs and associates its label, error and support text', async () => {
  const focused: (EventTarget | null)[] = [];
  const view = await render<typeof Select<string>>(Select, {
    props: {
      label: 'Office',
      required: true,
      supportText: 'Choose your location.',
      errorText: 'Choose an active office.',
      class: ['rounded-none'],
    },
    attrs: {
      name: 'office',
      autocomplete: 'off',
      'aria-describedby': 'context',
      'aria-invalid': false,
      onFocus: (event: FocusEvent) => focused.push(event.currentTarget),
    },
    slots: { label: () => h('strong', 'Regional office'), default: options },
  });
  const field = view.getByRole('combobox', { name: fieldName('Regional office') });
  const select = nativeSelect(field.element());
  const { id } = select;
  const label = select.labels?.[0];
  expect(id).not.toBe('');
  expect(label?.htmlFor).toBe(id);
  await view.getByText('Regional office', { exact: true }).click();
  await expect.element(field).toHaveFocus();
  expect(focused).toEqual([select]);
  expect(select.required).toBe(true);
  await expect.element(view.getByText('※必須', { exact: true })).toBeVisible();
  await expect.element(field).toHaveAttribute('name', 'office');
  await expect.element(field).toHaveAttribute('autocomplete', 'off');
  await expect
    .element(field)
    .toHaveAttribute('aria-describedby', `${id}-error ${id}-support context`);
  await expect.element(field).toHaveAttribute('aria-invalid', 'true');
  await expect
    .element(field)
    .toHaveAccessibleDescription('Choose an active office. Choose your location.');
  await expect
    .element(field)
    .toHaveStyle({ height: '56px', paddingRight: '40px', borderRadius: '0px' });
  expect(select.nextElementSibling).toBeInstanceOf(SVGElement);
  expect(select.nextElementSibling?.getAttribute('aria-hidden')).toBe('true');

  await view.rerender({ id: 'office', errorText: '', blockSize: 'sm' });
  expect(label?.htmlFor).toBe('office');
  await expect.element(field).toHaveAttribute('id', 'office');
  await expect.element(field).toHaveAttribute('aria-describedby', 'office-support context');
  await expect.element(field).toHaveAttribute('aria-invalid', 'false');
  await expect.element(field).toHaveStyle({ height: '40px' });
  await expect.element(view.getByText('Choose an active office.')).not.toBeInTheDocument();
});

test('Select example connects native validation, keyboard submission, disabled state and reset', async () => {
  const view = await render(Example);
  const field = view.getByRole('combobox', { name: fieldName('都道府県') });
  const reception = view.getByRole('combobox', { name: fieldName('受付方法') });
  const disabled = view.getByRole('combobox', { name: fieldName('相談方法') });
  const select = nativeSelect(field.element());
  const form = select.form;
  const prompt = select.options[0];
  if (!form || !prompt) throw new Error('Expected example form and prompt');
  const submit = view.getByRole('button', { name: '送信' });
  expect(prompt.disabled).toBe(false);
  expect(select.selectedOptions[0]).toBe(prompt);
  await expect.element(field).toHaveAccessibleDescription('お住まいの地域を選んでください。');
  expect(select.querySelector('optgroup[label="近畿"] option:disabled')?.textContent).toBe(
    '大阪府',
  );
  await expect.element(reception).toHaveStyle({ height: '48px' });
  await expect.element(disabled).toBeDisabled();
  await expect.element(disabled).toHaveValue('窓口');
  expect(new FormData(form).has('consultation')).toBe(false);

  await userEvent.tab();
  await expect.element(field).toHaveFocus();
  await expect.element(field).toHaveStyle({ outlineWidth: '4px' });
  form.requestSubmit();
  expect(select.validity.valueMissing).toBe(true);
  await expect.element(field).toHaveAttribute('aria-invalid', 'true');
  await expect
    .element(field)
    .toHaveAccessibleDescription('都道府県を選択してください。 お住まいの地域を選んでください。');
  await expect.element(view.getByRole('status')).not.toBeInTheDocument();

  await userEvent.keyboard('{ArrowDown}');
  await expect.element(field).toHaveValue('東京都');
  await expect.element(field).not.toHaveAttribute('aria-invalid');

  await userEvent.keyboard('{ArrowUp}');
  await expect.element(field).toHaveValue('');
  expect(select.selectedOptions[0]).toBe(prompt);
  expect(select.validity.valueMissing).toBe(true);
  expect(new FormData(form).get('prefecture')).toBe('');
  await expect.element(field).toHaveAttribute('aria-invalid', 'true');

  await userEvent.keyboard('{ArrowDown}');
  await expect.element(field).toHaveValue('東京都');
  await userEvent.tab();
  await expect.element(reception).toHaveFocus();
  await userEvent.keyboard('{ArrowUp}');
  await userEvent.tab();
  await expect.element(submit).toHaveFocus();
  await submit.click();
  await expect
    .element(view.getByRole('status'))
    .toHaveTextContent('送信内容：東京都（オンライン）');
  const data = new FormData(form);
  expect([...data]).toEqual([
    ['prefecture', '東京都'],
    ['reception', 'オンライン'],
  ]);

  await view.getByRole('button', { name: '初期値に戻す' }).click();
  await expect.element(field).toHaveValue('');
  await expect.element(field).not.toHaveAttribute('aria-invalid');
  await expect.element(reception).toHaveValue('窓口');
  await expect.element(view.getByRole('status')).not.toBeInTheDocument();
});
