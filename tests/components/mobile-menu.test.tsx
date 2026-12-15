import { afterEach, beforeEach, expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { MobileMenu } from '@dads-ui/react/mobile-menu';
import MobileMenuExample from '../../apps/docs/src/examples/react/mobile-menu';

beforeEach(async () => {
  await page.viewport(375, 667);
});

afterEach(async () => {
  await page.viewport(1280, 900);
});

test('drill-down moves focus into the new level and back to its exact opener', async () => {
  const originalUrl = location.href;
  try {
    const screen = await render(<MobileMenuExample />);
    const trigger = screen.getByRole('button', { name: '手続きメニュー' });
    trigger.element().focus();
    await userEvent.keyboard('{Enter}');
    const drawer = screen.getByRole('dialog', { name: '手続きメニュー' });
    const branch = drawer.getByRole('button', { name: '窓口サービス' });
    await userEvent.tab();
    await expect.element(branch).toHaveFocus();
    await expect.element(branch).toHaveStyle({ minHeight: '44px' });
    await userEvent.keyboard(' ');
    const back = drawer.getByRole('button', { name: '戻る' });
    await expect.element(back).toHaveFocus();
    await expect.element(drawer.getByRole('heading', { name: '窓口サービス' })).toBeVisible();
    await expect
      .element(drawer.getByRole('link', { name: '交通アクセス' }))
      .not.toBeInTheDocument();
    await userEvent.keyboard('{Enter}');
    await expect.element(branch).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.tab();
    const link = drawer.getByRole('link', { name: '証明書の発行' });
    await expect.element(link).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => location.hash).toBe('#certificates');
    await expect.element(drawer).not.toBeInTheDocument();
  } finally {
    history.replaceState(history.state, '', originalUrl);
  }
});

test('inline expansion leaves sibling links in place and Escape restores focus', async () => {
  const screen = await render(<MobileMenuExample />);
  const trigger = screen.getByRole('button', { name: '案内メニュー' });
  await trigger.click();
  const drawer = screen.getByRole('dialog', { name: '案内メニュー' });
  expect(drawer.element().getBoundingClientRect().left).toBe(0);
  const branch = drawer.getByRole('button', { name: '窓口サービス' });
  branch.element().focus();
  await userEvent.keyboard('{Enter}');
  await expect.element(branch).toHaveAttribute('aria-expanded', 'true');
  await expect.element(drawer.getByRole('link', { name: '交通アクセス' })).toBeVisible();
  await userEvent.tab();
  await expect.element(drawer.getByRole('link', { name: '証明書の発行' })).toHaveFocus();
  await userEvent.tab({ shift: true });
  await userEvent.keyboard(' ');
  await expect.element(drawer.getByRole('link', { name: '証明書の発行' })).not.toBeInTheDocument();
  await userEvent.keyboard('{Escape}');
  await expect.element(trigger).toHaveFocus();
});

test('refreshing item data keeps focus on the same link in the active section', async () => {
  const originalUrl = location.href;
  try {
    const screen = await render(<MobileMenuExample />);
    await screen.getByRole('button', { name: '手続きメニュー' }).click();
    const drawer = screen.getByRole('dialog');
    const branch = drawer.getByRole('button', { name: '窓口サービス' });
    await branch.click();
    const back = drawer.getByRole('button', { name: '戻る' });
    await expect.element(back).toHaveFocus();
    await userEvent.tab();
    await userEvent.tab();
    const link = drawer.getByRole('link', { name: '引越しの届出' });
    await expect.element(link).toHaveFocus();
    // Update the current destination in the hidden root level, not this section.
    history.replaceState(null, '', '#access');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await expect
      .poll(() => drawer.element().querySelector('a[href="#access"]')?.getAttribute('aria-current'))
      .toBe('page');
    await expect.element(link).toHaveFocus();
    await back.click();
    await expect.element(branch).toHaveFocus();
  } finally {
    history.replaceState(history.state, '', originalUrl);
  }
});

test('removing the open section returns to the root without losing focus or reopening it later', async () => {
  const section = {
    id: 'services',
    label: '窓口サービス',
    links: [{ id: 'moving', label: '引越しの届出', href: '#moving' }],
  };
  const access = { id: 'access', label: '交通アクセス', href: '#access' };
  const screen = await render(<MobileMenu items={[section, access]} />);
  await screen.getByRole('button', { name: 'メニュー' }).click();
  const drawer = screen.getByRole('dialog', { name: 'メニュー' });
  await drawer.getByRole('button', { name: '窓口サービス' }).click();
  await userEvent.tab();
  await expect.element(drawer.getByRole('link', { name: '引越しの届出' })).toHaveFocus();

  await screen.rerender(<MobileMenu items={[access]} />);
  await expect.element(drawer.getByRole('link', { name: '交通アクセス' })).toBeVisible();
  // Focus stays in the drawer rather than falling to the page behind the modal.
  await expect.poll(() => drawer.element().contains(document.activeElement)).toBe(true);

  await screen.rerender(<MobileMenu items={[section, access]} />);
  await expect.element(drawer.getByRole('button', { name: '窓口サービス' })).toBeVisible();
  await expect.element(drawer.getByRole('button', { name: '戻る' })).not.toBeInTheDocument();
});

test('switching to inline mode while a section is open shows the inline list', async () => {
  const items = [
    {
      id: 'services',
      label: '窓口サービス',
      links: [{ id: 'moving', label: '引越しの届出', href: '#moving' }],
    },
  ];
  const screen = await render(<MobileMenu items={items} />);
  await screen.getByRole('button', { name: 'メニュー' }).click();
  const drawer = screen.getByRole('dialog', { name: 'メニュー' });
  await drawer.getByRole('button', { name: '窓口サービス' }).click();
  await screen.rerender(<MobileMenu items={items} mode="inline" />);
  const disclosure = drawer.getByRole('button', { name: '窓口サービス' });
  await expect.element(disclosure).toBeVisible();
  await expect.element(disclosure).toHaveAttribute('aria-expanded', 'false');
  await expect.element(drawer.getByRole('button', { name: '戻る' })).not.toBeInTheDocument();
});
