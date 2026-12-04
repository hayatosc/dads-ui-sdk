import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import InputTextExample from '../../apps/docs/src/examples/react/input-text';

function nativeForm(container: HTMLElement): HTMLFormElement {
  const form = container.querySelector('form');
  if (!(form instanceof HTMLFormElement)) throw new Error('Expected a native form');
  return form;
}

function nativeInput(element: Element): HTMLInputElement {
  if (!(element instanceof HTMLInputElement)) throw new Error('Expected a native input');
  return element;
}

test('clicking the visible label focuses the input; invalid stays editable while disabled is not submitted', async () => {
  const screen = await render(<InputTextExample />);
  const form = nativeForm(screen.container);
  const email = screen.getByRole('textbox', { name: /メールアドレス/ });
  const disabled = screen.getByRole('textbox', { name: /代理人の連絡先/ });
  const label = Array.from(screen.container.querySelectorAll('label')).find((node) =>
    /^メールアドレス/.test(node.textContent ?? ''),
  );
  if (!label) throw new Error('Expected the email label');
  await userEvent.click(label);
  await expect.element(email).toHaveFocus();
  const focused = document.activeElement?.getAttribute('name') ?? null;
  await userEvent.keyboard('invalid');
  await userEvent.tab();
  await expect.element(email).toHaveAccessibleDescription(/正しい形式で入力してください。/);
  await expect.element(disabled).toHaveAccessibleDescription('本人による申請では使用しません。');
  await expect.element(disabled).toBeDisabled();
  await expect.element(disabled).toHaveAccessibleName(/代理人の連絡先\s*無効/);
  await disabled.click({ force: true });
  await userEvent.keyboard('attempt');
  await expect.element(disabled).not.toHaveFocus();
  const emailNode = nativeInput(email.element());
  expect(focused).toBe('email');
  expect(emailNode.getAttribute('aria-invalid')).toBe('true');
  expect(!emailNode.disabled && !emailNode.readOnly).toBe(true);
  expect(getComputedStyle(emailNode).borderTopColor).toBe('rgb(236, 0, 0)');
  expect(disabled.element().getAttribute('aria-invalid')).toBeNull();
  expect(getComputedStyle(disabled.element()).borderTopColor).toBe('rgb(179, 179, 179)');
  await expect.element(disabled).toHaveValue('office@example.jp');
  expect(new FormData(form).has('representative')).toBe(false);
});

test('native email validity, correction, readonly values and keyboard focus', async () => {
  const screen = await render(<InputTextExample />);
  const form = nativeForm(screen.container);
  const email = screen.getByRole('textbox', { name: /メールアドレス/ });
  const receipt = screen.getByRole('textbox', { name: /受付番号/ });
  await expect.element(email).toHaveAccessibleDescription('申請内容の控えを受け取るアドレスです。');
  await expect.element(email).toHaveStyle({ height: '56px', borderRadius: '8px' });
  await userEvent.tab();
  await expect.element(email).toHaveFocus();
  await expect.element(email).toHaveStyle({ outlineWidth: '4px' });
  await email.fill('invalid');
  await userEvent.tab();
  await expect.element(receipt).toHaveFocus();
  expect(nativeInput(receipt.element()).readOnly).toBe(true);
  await expect.element(receipt).toHaveStyle({ borderStyle: 'dashed' });
  await expect.element(email).toHaveAttribute('aria-invalid', 'true');
  await expect
    .element(email)
    .toHaveAccessibleDescription(/メールアドレスを正しい形式で入力してください。 申請内容/);
  await email.fill('person@example.jp');
  await expect.element(email).not.toHaveAttribute('aria-invalid', 'true');
  await expect.element(email).toHaveAccessibleDescription('申請内容の控えを受け取るアドレスです。');
  expect(Object.fromEntries(new FormData(form))).toEqual({
    email: 'person@example.jp',
    receipt: 'A-102',
  });
});
