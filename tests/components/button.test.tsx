import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Button, ButtonLink } from '@dads-ui/react/button';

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
    <Button size="md" variant="outline" className="px-8 rounded-none">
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
    <ButtonLink href="#preview" aria-disabled="true" tabIndex={-1} onClick={activate}>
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
