import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import SwitchExample from '../../apps/docs/src/examples/react/switch';
import { Switch } from '@dads-ui/react/switch';
import FormValidityFixture from '../fixtures/browser/form-validity-fixture';
import SwitchFixture from '../fixtures/browser/switch.fixture';

function nativeForm(container: HTMLElement): HTMLFormElement {
  const form = container.querySelector('form');
  if (!(form instanceof HTMLFormElement)) throw new Error('Expected a native form');
  return form;
}

test('binary switch changes presentation immediately without submitting its form', async () => {
  const screen = await render(<SwitchExample />);
  const form = nativeForm(screen.container);
  const toggle = screen.getByRole('switch', { name: 'ふりがな表示' });
  await expect.element(toggle).toHaveAttribute('type', 'button');
  await expect.element(toggle).not.toBeChecked();
  await expect
    .element(toggle)
    .toHaveAccessibleDescription('見出しのふりがなの表示を切り替えます。');
  const track = toggle.element().querySelector(':scope > span[aria-hidden="true"]');
  if (!(track instanceof HTMLElement)) throw new Error('Expected the switch track');
  await expect.element(track).toHaveStyle({ width: '56px' });
  form.addEventListener('submit', () => {
    form.dataset.submitted = 'true';
  });
  await userEvent.tab();
  await expect.element(toggle).toHaveFocus();
  await expect.element(toggle).toHaveStyle({ outlineWidth: '4px' });
  await userEvent.keyboard('{Enter}');
  await expect.element(toggle).toBeChecked();
  await expect.element(screen.container.querySelector('rt')).toHaveTextContent('しんせい');
  expect(new FormData(form).get('furigana')).toBe('visible');
  await userEvent.keyboard(' ');
  await expect.element(toggle).not.toBeChecked();
  expect(new FormData(form).has('furigana')).toBe(false);
  expect(screen.container.querySelectorAll('rt')).toHaveLength(0);
  await screen.getByText('ふりがな表示', { exact: true }).click();
  await expect.element(toggle).toBeChecked();
  await expect.element(form).not.toHaveAttribute('data-submitted', 'true');
});

test('both mode switches have complementary states and change the preview', async () => {
  const screen = await render(<SwitchExample />);
  const form = nativeForm(screen.container);
  const group = screen.getByRole('group', { name: '説明の長さ' });
  const short = group.getByRole('switch', { name: '短い' });
  const full = group.getByRole('switch', { name: '詳しい' });
  await expect.element(short).toBeChecked();
  await expect.element(full).not.toBeChecked();
  short.element().focus();
  await userEvent.keyboard('{Enter}');
  await expect.element(short).not.toBeChecked();
  await expect.element(full).toBeChecked();
  await expect
    .element(screen.getByText('必要な書類をそろえて、窓口または郵送で提出します。'))
    .toBeVisible();
  expect(new FormData(form).get('description')).toBe('full');
  full.element().focus();
  await userEvent.keyboard(' ');
  await expect.element(short).toBeChecked();
  await expect.element(screen.getByText('書類を提出します。')).toBeVisible();
});

test('a locked unchecked preference remains off without blocking submission', async () => {
  const screen = await render(<FormValidityFixture />);
  const form = nativeForm(screen.container);
  const toggle = screen.getByRole('switch', { name: '通知 編集不可' });
  await expect.element(toggle).toHaveAttribute('aria-readonly', 'true');
  await expect.element(toggle).not.toHaveAttribute('aria-required', 'true');
  await toggle.click();
  await expect.element(toggle).not.toBeChecked();
  toggle.element().focus();
  await userEvent.keyboard(' ');
  await expect.element(toggle).not.toBeChecked();
  await screen.getByRole('button', { name: '送信', exact: true }).click();
  await expect.element(screen.getByText('送信：1回')).toBeVisible();
  expect(new FormData(form).has('notifications')).toBe(false);
});

test('a disabled preference stays on but only its read-only peer is focusable and successful', async () => {
  const screen = await render(<SwitchFixture />);
  const form = nativeForm(screen.container);
  const disabled = screen.getByRole('switch', { name: '自動更新 無効' });
  const readOnly = screen.getByRole('switch', { name: '通知 編集不可' });
  await expect.element(disabled).toBeDisabled();
  await expect.element(disabled).toBeChecked();
  await userEvent.tab();
  await expect.element(readOnly).toHaveFocus();
  await expect.element(readOnly).toHaveAttribute('aria-readonly', 'true');
  await userEvent.keyboard('{Enter}');
  await expect.element(readOnly).toBeChecked();
  await disabled.click({ force: true });
  await expect.element(disabled).toBeChecked();
  expect([...new FormData(form).keys()]).toEqual(['notifications']);
});

test('a disabled Switch says so in its label, like the other DADS fields', async () => {
  const screen = await render(<Switch label="通知" disabled />);
  await expect.element(screen.getByRole('switch')).toHaveAccessibleName('通知 無効');
});
