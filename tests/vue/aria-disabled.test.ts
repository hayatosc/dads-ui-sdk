import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { h, shallowRef } from 'vue';
import { render } from 'vitest-browser-vue';
import { Button, ButtonLink } from '@dads-ui/vue/button';
import { Checkbox } from '@dads-ui/vue/checkbox';
import { ChipTag } from '@dads-ui/vue/chip-tag';
import { Combobox } from '@dads-ui/vue/combobox';
import { DatePicker } from '@dads-ui/vue/date-picker';
import { HamburgerMenuButton } from '@dads-ui/vue/hamburger-menu-button';
import { InputText } from '@dads-ui/vue/input-text';
import { Radio } from '@dads-ui/vue/radio';
import { Select } from '@dads-ui/vue/select';
import { Textarea } from '@dads-ui/vue/textarea';

// DADS keeps aria-disabled controls in the tab order and blocks their operation instead.
// Locators treat aria-disabled as disabled, so check the native property and force pointer input.

function nativeEnabled(element: Element) {
  if (!('disabled' in element)) throw new Error('Expected a form control');
  return element.disabled === false;
}

function nativeForm(element: Element) {
  const form = element.closest('form');
  if (!form) throw new Error('Expected a native form');
  return form;
}

test('aria-disabled buttons stay focusable but neither activate nor submit', async () => {
  const activate = vi.fn();
  const remove = vi.fn();
  const toggle = vi.fn();
  const submit = vi.fn((event: SubmitEvent) => event.preventDefault());
  const view = await render({
    render: () =>
      h('form', { onSubmit: submit }, [
        h('input', { 'aria-label': '検索語' }),
        h(Button, { type: 'submit', ariaDisabled: 'true', onClick: activate }, () => '送信'),
        h(ChipTag, { label: '窓口', 'aria-disabled': true, onRemove: remove }),
        h(HamburgerMenuButton, {
          expanded: false,
          controls: 'site-nav',
          'aria-disabled': true,
          'onUpdate:expanded': toggle,
        }),
      ]),
  });
  const button = view.getByRole('button', { name: '送信' });
  const chip = view.getByRole('button', { name: '窓口を解除' });
  const menu = view.getByRole('button', { name: 'メニュー' });
  for (const control of [button, chip, menu]) {
    await expect.element(control).toHaveAttribute('aria-disabled', 'true');
    expect(nativeEnabled(control.element())).toBe(true);
    control.element().focus();
    await expect.element(control).toHaveFocus();
    await userEvent.keyboard('{Enter} ');
    await control.click({ force: true });
  }
  view.getByRole('textbox', { name: '検索語' }).element().focus();
  await userEvent.keyboard('{Enter}');
  expect([activate, remove, toggle, submit].map((spy) => spy.mock.calls.length)).toEqual([
    0, 0, 0, 0,
  ]);
  await expect.element(button).toHaveStyle({ backgroundColor: 'rgb(179, 179, 179)' });
});

test('ButtonLink matches the React link button and withholds an aria-disabled destination', async () => {
  const activate = vi.fn();
  const disabled = shallowRef(true);
  const view = await render({
    render: () =>
      h(
        ButtonLink,
        { href: '#preview', variant: 'outline', ariaDisabled: disabled.value, onClick: activate },
        () => '保存してプレビュー',
      ),
  });
  const link = view.getByRole('link', { name: '保存してプレビュー' });
  await expect.element(link).toHaveAttribute('aria-disabled', 'true');
  await expect.element(link).not.toHaveAttribute('href');
  await expect.element(link).toHaveAttribute('data-type', 'outline');
  const originalURL = location.href;
  link.element().focus();
  await expect.element(link).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await link.click({ force: true });
  expect(activate).not.toHaveBeenCalled();
  expect(location.href).toBe(originalURL);

  disabled.value = false;
  await expect.element(link).toHaveAttribute('href', '#preview');
  await expect.element(link).not.toHaveAttribute('role');
  await link.click();
  expect(activate).toHaveBeenCalledTimes(1);
});

test('aria-disabled text fields stay focusable, read-only and submitted', async () => {
  const view = await render({
    render: () =>
      h('form', [
        h(InputText, { label: '氏名', name: 'name', defaultValue: '山田', ariaDisabled: true }),
        h(Textarea, { label: '備考', name: 'note', defaultValue: 'なし', ariaDisabled: 'true' }),
      ]),
  });
  const name = view.getByRole('textbox', { name: '氏名 無効' });
  const note = view.getByRole('textbox', { name: '備考 無効' });
  for (const field of [name, note]) {
    expect(nativeEnabled(field.element())).toBe(true);
    await expect.element(field).toHaveAttribute('readonly');
    await expect.element(field).toHaveStyle({ borderTopStyle: 'solid' });
    field.element().focus();
    await expect.element(field).toHaveFocus();
    await userEvent.keyboard('追記');
  }
  const form = nativeForm(name.element());
  expect(Object.fromEntries(new FormData(form))).toEqual({ name: '山田', note: 'なし' });
});

test('an aria-disabled select keeps focus and submission but ignores selection keys', async () => {
  const update = vi.fn();
  const view = await render({
    render: () =>
      h('form', [
        h(
          Select,
          {
            label: '窓口',
            name: 'office',
            defaultValue: 'desk',
            ariaDisabled: true,
            'onUpdate:modelValue': update,
          },
          () => [
            h('option', { value: '' }, '選択してください'),
            h('option', { value: 'desk' }, '窓口'),
            h('option', { value: 'mail' }, '郵送'),
          ],
        ),
        h('button', { type: 'button' }, '次へ'),
      ]),
  });
  const select = view.getByRole('combobox', { name: '窓口 無効' });
  expect(nativeEnabled(select.element())).toBe(true);
  select.element().focus();
  await userEvent.keyboard('{ArrowDown}{End}m');
  await expect.element(select).toHaveValue('desk');
  await userEvent.keyboard('{Tab}');
  await expect.element(view.getByRole('button', { name: '次へ' })).toHaveFocus();
  expect(update).not.toHaveBeenCalled();
  expect(new FormData(nativeForm(select.element())).get('office')).toBe('desk');
});

test('aria-disabled choices stay focusable and keep their models', async () => {
  const agreed = shallowRef(false);
  const contact = shallowRef('call');
  const view = await render({
    render: () =>
      h('form', [
        h(Checkbox, {
          label: '同意する',
          name: 'agree',
          'aria-disabled': true,
          modelValue: agreed.value,
          'onUpdate:modelValue': (next: unknown) => (agreed.value = next === true),
        }),
        h('fieldset', [
          h(Radio, {
            label: '電話',
            name: 'contact',
            value: 'call',
            modelValue: contact.value,
            'onUpdate:modelValue': (next: string) => (contact.value = next),
          }),
          h(Radio, {
            label: '郵送',
            name: 'contact',
            value: 'mail',
            'aria-disabled': 'true',
            modelValue: contact.value,
            'onUpdate:modelValue': (next: string) => (contact.value = next),
          }),
        ]),
      ]),
  });
  const agree = view.getByRole('checkbox', { name: '同意する' });
  const mail = view.getByRole('radio', { name: '郵送' });
  agree.element().focus();
  await expect.element(agree).toHaveFocus();
  await userEvent.keyboard(' ');
  await agree.click({ force: true });
  await view.getByText('同意する').click({ force: true });
  await mail.click({ force: true });
  view.getByRole('radio', { name: '電話' }).element().focus();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(agree).not.toBeChecked();
  await expect.element(mail).not.toBeChecked();
  expect([agreed.value, contact.value]).toEqual([false, 'call']);
  expect(Object.fromEntries(new FormData(nativeForm(mail.element())))).toEqual({
    contact: 'call',
  });
});

test('an aria-disabled date picker keeps fields focusable but cannot edit or open its calendar', async () => {
  const update = vi.fn();
  const view = await render({
    render: () =>
      h('form', [
        h(DatePicker, {
          label: '予約日',
          name: 'visit',
          defaultValue: '2025-06-15',
          withCalendar: true,
          ariaDisabled: true,
          'onUpdate:modelValue': update,
        }),
      ]),
  });
  const year = view.getByRole('textbox', { name: '年', exact: true });
  const trigger = view.getByRole('button', { name: '予約日をカレンダーから選択' });
  await expect.element(year).toHaveAttribute('readonly');
  await expect.element(year).toHaveAttribute('aria-disabled', 'true');
  year.element().focus();
  await userEvent.keyboard('{Backspace}9');
  await expect.element(year).toHaveValue('2025');
  await expect.element(trigger).toHaveAttribute('aria-disabled', 'true');
  trigger.element().focus();
  await expect.element(trigger).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await trigger.click({ force: true });
  await expect.element(view.getByRole('dialog')).not.toBeInTheDocument();
  expect(update).not.toHaveBeenCalled();
  expect(new FormData(nativeForm(year.element())).get('visit')).toBe('2025-06-15');
});

test('Combobox selection starts from a listed defaultValue and resets to it like React', async () => {
  const view = await render({
    render: () =>
      h('form', [
        h(Combobox, {
          mode: 'selection',
          label: '窓口',
          name: 'office',
          options: ['北口', '南口'],
          defaultValue: '南口',
        }),
        h(Combobox, {
          mode: 'selection',
          label: '別窓口',
          name: 'other',
          options: ['北口', '南口'],
          defaultValue: '東口',
        }),
      ]),
  });
  const trigger = view.getByRole('button', { name: /^窓口 / });
  await expect.element(trigger).toHaveAccessibleName('窓口 南口');
  await expect
    .element(view.getByRole('button', { name: /^別窓口 / }))
    .toHaveAccessibleName('別窓口 選択してください');
  const form = nativeForm(trigger.element());
  expect(Object.fromEntries(new FormData(form))).toEqual({ office: '南口', other: '' });
  await trigger.click();
  await view.getByRole('option', { name: '北口', exact: true }).click();
  await expect.element(trigger).toHaveAccessibleName('窓口 北口');
  form.reset();
  await expect.element(trigger).toHaveAccessibleName('窓口 南口');
  expect(new FormData(form).get('office')).toBe('南口');
});
