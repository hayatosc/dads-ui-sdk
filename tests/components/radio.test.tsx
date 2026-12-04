import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import RadioExample from '../../apps/docs/src/examples/react/radio';

test('validates the labeled set; arrow keys move the single successful choice', async () => {
  const screen = await render(<RadioExample />);
  const group = screen.getByRole('group', { name: '書類の受け取り方法（必須）' });
  const mail = group.getByRole('radio', { name: '郵送' });
  const counter = group.getByRole('radio', { name: '窓口' });
  const delivery = group.getByRole('radio', { name: /宅配/ });
  await expect.element(delivery).toBeDisabled();
  await expect.element(mail).toHaveStyle({ width: '20px', borderTopWidth: '2px' });
  await screen.getByRole('button', { name: '選択内容を確認' }).click();
  await expect.element(mail).toHaveFocus();
  await expect.element(mail).toHaveAttribute('aria-invalid', 'true');
  await expect
    .element(counter)
    .toHaveAccessibleDescription(/受け取り方法を選択してください。 いずれか1つ/);
  await userEvent.keyboard('{Space}');
  await expect.element(mail).toBeChecked();
  await expect.element(mail).not.toHaveAttribute('aria-invalid', 'true');
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(counter).toHaveFocus();
  await expect.element(counter).toBeChecked();
  await expect.element(mail).not.toBeChecked();
  await delivery.click({ force: true });
  await expect.element(delivery).not.toBeChecked();
  await expect.element(counter).toBeChecked();
  const form = screen.container.querySelector('form');
  if (!(form instanceof HTMLFormElement)) throw new Error('Expected a form element');
  expect(new FormData(form).getAll('method')).toEqual(['counter']);
  counter.element().focus();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(mail).toHaveFocus();
  await expect.element(mail).toBeChecked();
});
