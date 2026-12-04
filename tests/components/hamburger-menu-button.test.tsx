import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import HamburgerMenuButtonExample from '../../apps/docs/src/examples/react/hamburger-menu-button';

test('the labelled hamburger toggles the controlled navigation using native button keys', async () => {
  const screen = await render(<HamburgerMenuButtonExample />);
  const open = screen.getByRole('button', { name: 'メニュー', exact: true });
  const nav = screen.getByRole('navigation', { name: 'ページ内メニュー' });
  expect(nav.query()).toBeNull();
  await userEvent.tab();
  await expect.element(open).toHaveFocus();
  await expect.element(open).toHaveStyle({ columnGap: '4px' });
  expect(open.element().querySelector('svg')).toHaveStyle({ width: '24px' });
  await userEvent.keyboard('{Enter}');
  const close = screen.getByRole('button', { name: '閉じる' });
  await expect.element(close).toHaveAttribute('aria-expanded', 'true');
  expect(close.element().getAttribute('aria-controls')).toBe(nav.element().id);
  await userEvent.tab();
  await expect.element(nav.getByRole('link', { name: '受付時間へ' })).toHaveFocus();
  await userEvent.tab({ shift: true });
  await userEvent.keyboard(' ');
  await expect.element(open).toHaveFocus();
  await expect.element(open).toHaveAttribute('aria-expanded', 'false');
  expect(nav.query()).toBeNull();
});
