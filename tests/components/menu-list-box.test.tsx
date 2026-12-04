import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import MenuListBoxExample from '../../apps/docs/src/examples/react/menu-list-box';

test('click enters the first item; Down followed by Enter invokes the second and restores the opener', async () => {
  const screen = await render(<MenuListBoxExample />);
  const trigger = screen.getByRole('button', { name: '表示設定' });
  const menu = screen.getByRole('menu', { name: '表示設定' });
  const items = menu.getByRole('menuitem');
  const sample = screen.getByText('窓口で申請書をご提出ください。');
  await trigger.click();
  await expect.element(items.first()).toHaveFocus();
  await expect.element(items.first()).toHaveAttribute('tabindex', '0');
  await userEvent.keyboard('{Enter}');
  await expect.element(sample).toHaveStyle({ fontSize: '24px' });
  await expect.element(trigger).toHaveFocus();
  await trigger.click();
  await expect.element(items.first()).toHaveFocus();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(items.nth(1)).toHaveFocus();
  await expect.element(items.nth(1)).toHaveAttribute('tabindex', '0');
  await expect.element(items.first()).toHaveAttribute('tabindex', '-1');
  await userEvent.keyboard('{Enter}');
  await expect.element(sample).toHaveStyle({ fontSize: '16px' });
  await expect.element(menu).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
  await trigger.click();
  await expect.element(items.first()).toHaveFocus();
  await trigger.click();
  await expect.element(menu).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
});

test('the menu button supports roving focus, disabled actions, selection and native links', async () => {
  const originalUrl = location.href;
  try {
    const screen = await render(<MenuListBoxExample />);
    const trigger = screen.getByRole('button', { name: '表示設定' });
    await expect.element(trigger).toHaveStyle({ minHeight: '44px' });
    trigger.element().focus();
    await userEvent.keyboard('{ArrowUp}');
    const menu = screen.getByRole('menu', { name: '表示設定' });
    const link = menu.getByRole('menuitem', { name: '利用案内へ' });
    const enlarge = menu.getByRole('menuitem', { name: '文字を大きくする' });
    const restore = menu.getByRole('menuitem', { name: '標準に戻す' });
    await expect.element(link).toHaveFocus();
    await expect.element(link).toHaveAttribute('href', '#reading-guide');
    await expect.element(menu).toHaveStyle({ paddingTop: '16px' });
    await userEvent.keyboard('{Home}');
    await expect.element(enlarge).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect.element(restore).toHaveFocus();
    await expect.element(restore).toBeDisabled();
    await userEvent.keyboard('{Enter}');
    await expect.element(menu).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(trigger).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect.element(enlarge).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect.element(menu).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
    await expect
      .element(screen.getByText('窓口で申請書をご提出ください。'))
      .toHaveStyle({ fontSize: '24px' });
    await userEvent.keyboard('{ArrowUp}');
    await expect.element(link).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => location.hash).toBe('#reading-guide');
    await expect.element(menu).not.toBeInTheDocument();
  } finally {
    history.replaceState(history.state, '', originalUrl);
  }
});
