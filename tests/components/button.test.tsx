import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Button, ButtonLink } from '@dads-ui/react/button';
import ButtonExample from '../../apps/docs/src/examples/react/button';

test('defaults to a non-submit button with the DADS medium appearance', async () => {
  const screen = await render(<Button>下書きを保存</Button>);
  const button = screen.getByRole('button', { name: '下書きを保存' });
  await expect.element(button).toHaveAttribute('type', 'button');
  await expect.element(button).toHaveStyle({
    backgroundColor: 'rgb(0, 23, 193)',
    minHeight: '48px',
    lineHeight: '16px',
    borderRadius: '8px',
  });
});

test('caller utilities replace conflicting defaults and preserve the rest of the button variant', async () => {
  const screen = await render(
    <Button size="md" variant="outline" className="rounded-none px-8">
      登録
    </Button>,
  );
  const button = screen.getByRole('button', { name: '登録' });
  await expect.element(button).toHaveStyle({
    paddingLeft: '32px',
    paddingRight: '32px',
    borderRadius: '0px',
    minHeight: '48px',
    borderTopWidth: '1px',
  });
  expect(button.element().classList.contains('px-4')).toBe(false);
  expect(button.element().classList.contains('rounded-lg')).toBe(false);
});

test('disabled ButtonLink exposes no destination and cannot activate', async () => {
  const activate = vi.fn();
  const screen = await render(
    <ButtonLink href="#preview" aria-disabled="true" onClick={activate}>
      保存してプレビュー
    </ButtonLink>,
  );
  const link = screen.getByRole('link', { name: '保存してプレビュー' });
  await expect.element(link).toHaveAttribute('aria-disabled', 'true');
  await expect.element(link).not.toHaveAttribute('href');
  expect(link.element()).toHaveProperty('href', '');
  const originalURL = location.href;
  link.element().focus();
  await expect.element(link).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await link.click({ force: true });
  expect(activate).not.toHaveBeenCalled();
  expect(location.href).toBe(originalURL);
});

test('native save actions, an aria-disabled submit and a keyboard link work together in the form', async () => {
  const originalUrl = location.href;
  try {
    const screen = await render(<ButtonExample />);
    const save = screen.getByRole('button', { name: '下書きを保存' });
    const form = screen.container.querySelector('form');
    if (!(form instanceof HTMLFormElement)) throw new Error('Expected a form element');
    let submissions = 0;
    form.addEventListener('submit', () => {
      submissions++;
    });
    await userEvent.tab();
    await expect.element(save).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect.element(screen.getByRole('status')).toHaveTextContent('保存回数：1');
    await userEvent.keyboard(' ');
    await expect.element(screen.getByRole('status')).toHaveTextContent('保存回数：2');
    await expect.element(save).toHaveStyle({ outlineWidth: '4px' });
    const submit = screen.getByRole('button', { name: '申請を送信' });
    await expect.element(submit).toHaveAttribute('aria-disabled', 'true');
    await expect
      .element(submit)
      .toHaveAccessibleDescription('必要な項目をすべて入力すると送信できます。');
    // DADS keeps the unavailable submit in the tab order and explains why it cannot be used.
    await userEvent.tab();
    await expect.element(submit).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await userEvent.tab();
    const link = screen.getByRole('link', { name: '保存について' });
    await expect.element(link).toHaveFocus();
    await submit.click({ force: true });
    expect(submissions).toBe(0);
    link.element().focus();
    await userEvent.keyboard('{Enter}');
    expect(location.hash).toBe('#button-notes');
  } finally {
    history.replaceState(history.state, '', originalUrl);
  }
});
