import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import SelectExample from '../../apps/docs/src/examples/react/select';

function nativeForm(container: HTMLElement): HTMLFormElement {
  const form = container.querySelector('form');
  if (!(form instanceof HTMLFormElement)) throw new Error('Expected a native form');
  return form;
}

test('a disabled select, not just a disabled option, skips focus, rejects choice changes and is omitted on submission', async () => {
  const screen = await render(
    <>
      <SelectExample />
      <a href="#back">部品の一覧に戻る</a>
    </>,
  );
  const form = nativeForm(screen.container);
  const enabled = screen.getByRole('combobox', { name: /都道府県/ });
  const disabled = screen.getByRole('combobox', { name: /相談方法/ });
  await expect.element(disabled).toBeDisabled();
  await expect.element(disabled).toHaveAccessibleName(/相談方法\s*無効/);
  expect(disabled.getByRole('option', { name: 'オンライン' }).elements()).toHaveLength(1);
  await expect.element(disabled).toHaveAccessibleDescription('現在、相談の受付を休止しています。');
  await userEvent.tab();
  await expect.element(enabled).toHaveFocus();
  await userEvent.keyboard('{ArrowDown}');
  await userEvent.tab();
  await expect.element(screen.getByRole('link', { name: '部品の一覧に戻る' })).toHaveFocus();
  const next = document.activeElement?.textContent ?? null;
  await disabled.click({ force: true });
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(disabled).not.toHaveFocus();
  expect(new FormData(form).get('prefecture')).toBe('tokyo');
  expect(next).toBe('部品の一覧に戻る');
  await expect.element(disabled).toBeDisabled();
  await expect.element(disabled).toHaveValue('counter');
  expect(new FormData(form).has('consultation')).toBe(false);
});

test('native selection supports grouped options, validity and keyboard selection', async () => {
  const screen = await render(
    <>
      <SelectExample />
      <a href="#back">部品の一覧に戻る</a>
    </>,
  );
  const form = nativeForm(screen.container);
  const field = screen.getByRole('combobox', { name: /都道府県/ });
  await expect.element(field).toHaveAccessibleDescription('お住まいの地域を選んでください。');
  await expect.element(field).toHaveStyle({ height: '56px', paddingRight: '40px' });
  const disabledOption = field
    .element()
    .querySelector('optgroup[label="近畿"] option[value="osaka"]');
  if (!(disabledOption instanceof HTMLOptionElement)) {
    throw new Error('Expected the disabled option element');
  }
  await expect.element(disabledOption).toBeDisabled();
  await userEvent.tab();
  await expect.element(field).toHaveFocus();
  await expect.element(field).toHaveStyle({ outlineWidth: '4px' });
  await userEvent.tab();
  await expect.element(field).toHaveAttribute('aria-invalid', 'true');
  await expect.element(field).toHaveAccessibleDescription(/都道府県を選択してください。 お住まい/);
  field.element().focus();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(field).toHaveValue('tokyo');
  await expect.element(field).not.toHaveAttribute('aria-invalid', 'true');
  expect(new FormData(form).get('prefecture')).toBe('tokyo');
});
