import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Button, ButtonLink } from '@dads-ui/react/button';
import { Checkbox } from '@dads-ui/react/checkbox';
import { ChipTag } from '@dads-ui/react/chip-tag';
import { DatePicker } from '@dads-ui/react/date-picker';
import { HamburgerMenuButton } from '@dads-ui/react/hamburger-menu-button';
import { InputText } from '@dads-ui/react/input-text';
import { Radio, RadioGroup } from '@dads-ui/react/radio';
import { Select } from '@dads-ui/react/select';
import { Textarea } from '@dads-ui/react/textarea';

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
  const submit = vi.fn((event: { preventDefault(): void }) => event.preventDefault());
  const screen = await render(
    <form onSubmit={submit}>
      <input aria-label="検索語" />
      <Button type="submit" aria-disabled="true" onClick={activate}>
        送信
      </Button>
      <ChipTag aria-disabled onRemove={remove}>
        窓口
      </ChipTag>
      <HamburgerMenuButton expanded={false} aria-disabled onClick={toggle} />
    </form>,
  );
  const button = screen.getByRole('button', { name: '送信' });
  const chip = screen.getByRole('button', { name: '窓口を解除' });
  const menu = screen.getByRole('button', { name: 'メニュー' });
  for (const control of [button, chip, menu]) {
    await expect.element(control).toHaveAttribute('aria-disabled', 'true');
    expect(nativeEnabled(control.element())).toBe(true);
    control.element().focus();
    await expect.element(control).toHaveFocus();
    await userEvent.keyboard('{Enter} ');
    await control.click({ force: true });
  }
  screen.getByRole('textbox', { name: '検索語' }).element().focus();
  await userEvent.keyboard('{Enter}');
  expect([activate, remove, toggle, submit].map((spy) => spy.mock.calls.length)).toEqual([
    0, 0, 0, 0,
  ]);
  await expect.element(button).toHaveStyle({ backgroundColor: 'rgb(179, 179, 179)' });
});

test('an aria-disabled ButtonLink stays in the tab order without a destination', async () => {
  const activate = vi.fn();
  const screen = await render(
    <>
      <input aria-label="前の項目" />
      <ButtonLink href="#preview" aria-disabled onClick={activate}>
        プレビュー
      </ButtonLink>
    </>,
  );
  const link = screen.getByRole('link', { name: 'プレビュー' });
  screen.getByRole('textbox', { name: '前の項目' }).element().focus();
  await userEvent.keyboard('{Tab}');
  await expect.element(link).toHaveFocus();
  await expect.element(link).not.toHaveAttribute('href');
  await userEvent.keyboard('{Enter}');
  await link.click({ force: true });
  expect(activate).not.toHaveBeenCalled();
});

test('aria-disabled text fields stay focusable, read-only and submitted', async () => {
  const screen = await render(
    <form>
      <InputText label="氏名" name="name" defaultValue="山田" aria-disabled />
      <Textarea label="備考" name="note" defaultValue="なし" aria-disabled="true" />
    </form>,
  );
  const name = screen.getByRole('textbox', { name: '氏名 無効' });
  const note = screen.getByRole('textbox', { name: '備考 無効' });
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
  const screen = await render(
    <form>
      <Select label="窓口" name="office" defaultValue="desk" aria-disabled>
        <option value="">選択してください</option>
        <option value="desk">窓口</option>
        <option value="mail">郵送</option>
      </Select>
      <button type="button">次へ</button>
    </form>,
  );
  const select = screen.getByRole('combobox', { name: '窓口 無効' });
  expect(nativeEnabled(select.element())).toBe(true);
  select.element().focus();
  await userEvent.keyboard('{ArrowDown}{End}m');
  await expect.element(select).toHaveValue('desk');
  await userEvent.keyboard('{Tab}');
  await expect.element(screen.getByRole('button', { name: '次へ' })).toHaveFocus();
  expect(new FormData(nativeForm(select.element())).get('office')).toBe('desk');
});

test('Checkbox caller classes override the default disabled border', async () => {
  const screen = await render(
    <Checkbox
      label="Unavailable"
      aria-disabled
      className="[&:is(:disabled,[aria-disabled=true])]:border-dads-red-900"
    />,
  );
  await expect.element(screen.getByRole('checkbox')).toHaveStyle({ borderColor: 'rgb(206, 0, 0)' });
});

test('aria-disabled choices stay focusable and keep their checked state', async () => {
  const change = vi.fn();
  const screen = await render(
    <form>
      <Checkbox label="同意する" name="agree" aria-disabled onChange={change} />
      <RadioGroup label="連絡方法">
        <Radio label="電話" name="contact" value="call" defaultChecked />
        <Radio label="郵送" name="contact" value="mail" aria-disabled onChange={change} />
      </RadioGroup>
    </form>,
  );
  const agree = screen.getByRole('checkbox', { name: '同意する' });
  const mail = screen.getByRole('radio', { name: '郵送' });
  agree.element().focus();
  await expect.element(agree).toHaveFocus();
  await userEvent.keyboard(' ');
  await agree.click({ force: true });
  await screen.getByText('同意する').click({ force: true });
  await mail.click({ force: true });
  await expect.element(agree).not.toBeChecked();
  await expect.element(mail).not.toBeChecked();
  screen.getByRole('radio', { name: '電話' }).element().focus();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(mail).not.toBeChecked();
  expect(change).not.toHaveBeenCalled();
  expect(Object.fromEntries(new FormData(nativeForm(mail.element())))).toEqual({
    contact: 'call',
  });
});

test('an aria-disabled date picker keeps fields focusable but cannot edit or open its calendar', async () => {
  const change = vi.fn();
  const screen = await render(
    <form>
      <DatePicker
        label="予約日"
        name="visit"
        defaultValue="2025-06-15"
        withCalendar
        aria-disabled
        onValueChange={change}
      />
    </form>,
  );
  const year = screen.getByRole('textbox', { name: '年', exact: true });
  const trigger = screen.getByRole('button', { name: '予約日をカレンダーから選択' });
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
  await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
  expect(change).not.toHaveBeenCalled();
  expect(new FormData(nativeForm(year.element())).get('visit')).toBe('2025-06-15');
});
