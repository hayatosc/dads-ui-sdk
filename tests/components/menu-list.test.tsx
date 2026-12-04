import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import MenuListExample from '../../apps/docs/src/examples/react/menu-list';

test('navigation links stay links while a disclosure toggles a nested list', async () => {
  const screen = await render(<MenuListExample />);
  const nav = screen.getByRole('navigation', { name: 'デザインシステムの資料' });
  const current = nav.getByRole('link', { name: 'メニューリストの使用例' });
  await expect.element(current).toHaveAttribute('aria-current', 'page');
  await expect.element(current).toHaveStyle({ fontWeight: '700', minHeight: '44px' });
  const branch = nav.getByRole('button', { name: '公式ガイド' });
  current.element().focus();
  await userEvent.tab();
  await expect.element(branch).toHaveFocus();
  await expect.element(branch).toHaveStyle({ outlineWidth: '4px' });
  await userEvent.keyboard('{Enter}');
  await expect.element(branch).toHaveAttribute('aria-expanded', 'true');
  const link = nav.getByRole('link', { name: '概要', exact: true });
  await expect
    .element(link)
    .toHaveAttribute('href', 'https://design.digital.go.jp/dads/components/menu-list/');
  await expect.element(link).toHaveStyle({ marginLeft: '16px' });
  await userEvent.tab();
  await expect.element(link).toHaveFocus();
  await userEvent.tab();
  const usage = nav.getByRole('link', { name: '使い方' });
  await expect.element(usage).toHaveFocus();
  await expect
    .element(usage)
    .toHaveAttribute('href', 'https://design.digital.go.jp/dads/components/menu-list/usage/');
  await userEvent.tab({ shift: true });
  await userEvent.tab({ shift: true });
  await userEvent.keyboard(' ');
  await expect.element(branch).toHaveAttribute('aria-expanded', 'false');
  await expect.element(link).not.toBeInTheDocument();
  await expect.element(branch).toHaveFocus();
});
