import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import CheckboxExample from '../../apps/docs/src/examples/react/checkbox';

test('mixed selection, group feedback and successful checkbox values', async () => {
  const screen = await render(<CheckboxExample />);
  const group = screen.getByRole('group', { name: '配信する情報' });
  const all = group.getByRole('checkbox', { name: 'すべて選択' });
  const news = group.getByRole('checkbox', { name: '広報' });
  await expect
    .element(news)
    .toHaveAccessibleDescription('受け取りたい情報を1つ以上選んでください。');
  const events = group.getByRole('checkbox', { name: /イベント/ });
  await expect.element(events).toBeDisabled();
  await expect.element(news).toHaveStyle({ width: '18px' });
  await expect.element(all).toHaveStyle({ width: '24px' });
  const allInput = all.element();
  if (!(allInput instanceof HTMLInputElement)) throw new Error('Expected native checkbox input');
  expect(allInput.indeterminate).toBe(true);
  expect(allInput.checked).toBe(false);
  await userEvent.tab();
  await expect.element(all).toHaveFocus();
  await expect.element(all).toHaveStyle({ outlineOffset: '2px' });
  await userEvent.keyboard('{Space}');
  await expect.element(group.getByRole('checkbox', { name: '防災' })).toBeChecked();
  await expect.element(all).toBeChecked();
  expect(allInput.indeterminate).toBe(false);
  await events.click({ force: true });
  await expect.element(events).not.toBeChecked();
  const form = screen.container.querySelector('form');
  if (!(form instanceof HTMLFormElement)) throw new Error('Expected a form element');
  expect(new FormData(form).getAll('topic')).toEqual(['広報', '防災']);
  allInput.focus();
  await userEvent.keyboard('{Space}');
  await expect.element(news).not.toBeChecked();
  await expect.element(news).toHaveAttribute('aria-invalid', 'true');
  await expect.element(group).toHaveAccessibleDescription(/情報を選択してください。 受け取りたい/);
  await expect.element(news).toHaveAccessibleDescription(/情報を選択してください。/);
  await news.click();
  await expect.poll(() => allInput.indeterminate).toBe(true);
  await expect.element(news).not.toHaveAttribute('aria-invalid', 'true');
});
