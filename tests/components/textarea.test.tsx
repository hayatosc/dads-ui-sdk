import { useState } from 'react';
import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Textarea } from '@dads-ui/react/textarea';
import TextareaExample from '../../apps/docs/src/examples/react/textarea';

function Note({
  label = 'メモ',
  limit = 100,
  submit,
}: {
  label?: string;
  limit?: number;
  submit?: () => void;
}) {
  const [note, setNote] = useState('');
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit?.();
      }}
    >
      <Textarea
        label={label}
        name="note"
        characterLimit={limit}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        supportText="個人を特定できる情報は記入しないでください。"
      />
      <button>送信</button>
    </form>
  );
}

test('counts multiline text without truncating it and clears excess validity on correction', async () => {
  const screen = await render(<Note />);
  const field = screen.getByRole('textbox', { name: 'メモ' });
  const node = field.element();
  if (!(node instanceof HTMLTextAreaElement) || !node.form)
    throw new Error('Expected a native form field');
  await expect
    .element(field)
    .toHaveAccessibleDescription('個人を特定できる情報は記入しないでください。');
  await expect.element(field).toHaveStyle({ resize: 'vertical', paddingLeft: '16px' });
  await userEvent.tab();
  await expect.element(field).toHaveFocus();
  await expect.element(field).toHaveStyle({ outlineWidth: '4px' });
  const long = 'あ'.repeat(101);
  await field.fill(long);
  await expect.element(field).toHaveValue(long);
  await expect.element(screen.getByText('101 / 100', { exact: false })).toBeVisible();
  await expect.element(field).toHaveAttribute('aria-invalid', 'true');
  await expect.element(field).toHaveAccessibleDescription(/1文字超過しています。 個人/);
  expect(node.validity.customError).toBe(true);
  await field.fill('住所\n変更');
  await expect.element(field).not.toHaveAttribute('aria-invalid', 'true');
  expect(node.validity.valid).toBe(true);
  await expect.element(screen.getByText('5 / 100', { exact: false })).toBeVisible();
  expect(new FormData(node.form).get('note')).toBe('住所\n変更');
});

test('does not validate or announce in-progress IME composition', async () => {
  const screen = await render(<Note />);
  const field = screen.getByRole('textbox', { name: 'メモ' });
  const live = screen.container.querySelector('[aria-live="assertive"]');
  await field.fill('あ'.repeat(100));
  field.element().dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
  await field.fill('あ'.repeat(101));
  await expect.element(field).not.toHaveAttribute('aria-invalid', 'true');
  await expect.element(screen.getByText('100 / 100', { exact: false })).toBeVisible();
  expect(live).toBeEmptyDOMElement();
  field.element().dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
  await expect.element(field).toHaveAttribute('aria-invalid', 'true');
  await expect.poll(() => live?.textContent).toBe('1文字超過');
});

test('counter preserves a consumer custom error across renders and corrections', async () => {
  const submit = vi.fn();
  const screen = await render(<Note limit={3} submit={submit} />);
  const field = screen.getByRole('textbox');
  await expect.element(field).toHaveAccessibleName('メモ');
  const node = field.element();
  if (!(node instanceof HTMLTextAreaElement)) throw new Error('Expected a native textarea');
  node.setCustomValidity('この内容は送信できません。');
  await screen.rerender(<Note label="確認用メモ" limit={3} submit={submit} />);
  await expect.element(field).toHaveAccessibleName('確認用メモ');
  expect(node.validationMessage).toBe('この内容は送信できません。');
  await screen.getByRole('button', { name: '送信' }).click();
  await expect.element(field).toHaveFocus();
  expect(submit).not.toHaveBeenCalled();
  await field.fill('1234');
  expect(node.validationMessage).toBe('この内容は送信できません。');
  node.setCustomValidity('');
  await field.fill('12345');
  expect(node.validationMessage).toBe('2文字超過しています。');
  node.setCustomValidity('内容を確認してください。');
  await field.fill('123');
  expect(node.validationMessage).toBe('内容を確認してください。');
});

test('disabled textarea skips Tab and refuses a physical click and typing; only the enabled note is submitted', async () => {
  const screen = await render(
    <>
      <TextareaExample />
      <a href="#back">部品の一覧に戻る</a>
    </>,
  );
  const enabled = screen.getByRole('textbox', { name: '問い合わせ内容（100文字以内）' });
  const disabled = screen.getByRole('textbox', { name: /追加の連絡事項/ });
  const original = '受付済み\n担当者が確認中です。';
  await expect.element(disabled).toBeDisabled();
  await expect.element(disabled).toHaveAccessibleName(/追加の連絡事項\s*無効/);
  await expect.element(disabled).toHaveValue(original);
  await expect.element(disabled).toHaveAccessibleDescription('追加受付の期間外です。');
  await enabled.fill('転居\n届出');
  await userEvent.tab();
  await expect.element(screen.getByRole('link', { name: '部品の一覧に戻る' })).toHaveFocus();
  expect(document.activeElement?.textContent ?? null).toBe('部品の一覧に戻る');
  await disabled.click({ force: true });
  await userEvent.keyboard('attempt{Backspace}');
  await expect.element(disabled).not.toHaveFocus();
  const node = disabled.element();
  if (!(node instanceof HTMLTextAreaElement) || !node.form) {
    throw new Error('Expected a native disabled textarea in a form');
  }
  expect(node.disabled).toBe(true);
  expect(node.value).toBe(original);
  const data = new FormData(node.form);
  expect(data.get('note')).toBe('転居\n届出');
  expect(data.has('followup')).toBe(false);
});

test('announces when a changed limit is exceeded without new typing, as in Vue', async () => {
  const screen = await render(<Note limit={10} />);
  const field = screen.getByRole('textbox', { name: 'メモ' });
  const live = screen.container.querySelector('[aria-live="assertive"]');
  const polite = screen.container.querySelector('[aria-live="polite"]');
  await field.fill('12345');
  await expect.poll(() => polite?.textContent, { timeout: 3000 }).toBe('残り5文字');
  await screen.rerender(<Note limit={3} />);
  await expect.poll(() => live?.textContent).toBe('2文字超過');
});
