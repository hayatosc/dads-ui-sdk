import { afterEach, expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import MegaMenuExample from '../../apps/docs/src/examples/react/mega-menu';

afterEach(async () => {
  vi.useRealTimers();
  await page.viewport(1280, 900);
});

test('a panel opens on activation and exposes its overview and every child destination', async () => {
  await page.viewport(1280, 900);
  const originalUrl = location.href;
  try {
    const screen = await render(<MegaMenuExample />);
    const nav = screen.getByRole('navigation', { name: '手続メニュー' });
    const trigger = nav.getByRole('button', { name: '窓口案内' });
    await expect.element(trigger).toHaveStyle({ minHeight: '64px' });
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      await trigger.hover();
      await vi.advanceTimersByTimeAsync(1000);
    } finally {
      vi.useRealTimers();
    }
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
    await trigger.click();
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
    const panel = document.querySelector('[data-slot="navigation-menu-viewport"]');
    if (!(panel instanceof HTMLElement)) throw new Error('Expected the navigation menu viewport');
    await expect.element(panel).toHaveStyle({ borderTopWidth: '1px' });
    expect(Array.from(panel.querySelectorAll('a'), (link) => link.textContent)).toEqual([
      '窓口案内の概要',
      '受付時間',
      '交通アクセス',
      '庁舎案内図',
    ]);
    const panelBounds = panel.getBoundingClientRect();
    const navBounds = nav.element().getBoundingClientRect();
    const brandBounds = screen
      .getByRole('link', { name: '市民サービスセンター' })
      .element()
      .getBoundingClientRect();
    expect(panelBounds.width).toBeGreaterThan(0);
    expect(navBounds.width).toBeGreaterThan(0);
    expect(brandBounds.width).toBeGreaterThan(0);
    expect(navBounds.x).toBeGreaterThanOrEqual(brandBounds.x + brandBounds.width);
    expect(navBounds.y).toBeLessThan(brandBounds.y + brandBounds.height);
    expect(panelBounds.width).toBeGreaterThanOrEqual(navBounds.width - 2);
    await screen.getByRole('link', { name: '交通アクセス' }).click();
    await expect.poll(() => location.hash).toBe('#access');
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
  } finally {
    history.replaceState(history.state, '', originalUrl);
  }
});

test('keyboard opens and traverses panels, Escape returns to the trigger', async () => {
  await page.viewport(1280, 900);
  const originalUrl = location.href;
  try {
    const screen = await render(<MegaMenuExample />);
    const nav = screen.getByRole('navigation', { name: '手続メニュー' });
    const trigger = nav.getByRole('button', { name: '窓口案内' });
    trigger.element().focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.tab();
    await expect.element(screen.getByRole('link', { name: '窓口案内の概要' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect.element(screen.getByRole('link', { name: '受付時間' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect.element(trigger).toHaveFocus();
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('{ArrowRight}');
    const next = nav.getByRole('button', { name: '証明書の申請' });
    await expect.element(next).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect.element(screen.getByRole('link', { name: '証明書の申請の概要' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => location.hash).toBe('#certificates');
  } finally {
    history.replaceState(history.state, '', originalUrl);
  }
});

test('the compact header has a usable mobile route to the same destinations', async () => {
  await page.viewport(375, 812);
  const originalUrl = location.href;
  try {
    const screen = await render(<MegaMenuExample />);
    await screen.getByRole('button', { name: 'メニュー' }).click();
    const nav = screen.getByRole('navigation', { name: '手続メニュー' });
    expect(nav.getByRole('button').elements()).toHaveLength(0);
    await nav.getByRole('link', { name: '住民票' }).click();
    await expect.poll(() => location.hash).toBe('#residence');
    await expect.poll(() => nav.elements()).toHaveLength(0);
  } finally {
    history.replaceState(history.state, '', originalUrl);
  }
});

test('switching to a compact viewport removes an open desktop panel from the tab order', async () => {
  await page.viewport(1280, 900);
  const screen = await render(<MegaMenuExample />);
  await screen.getByRole('button', { name: '窓口案内' }).click();
  const overview = screen.getByRole('link', { name: '窓口案内の概要' });
  await expect.element(overview).toBeVisible();
  await page.viewport(375, 812);
  await expect.poll(() => overview.elements()).toHaveLength(0);
  await screen.getByRole('button', { name: 'メニュー' }).click();
  expect(overview.elements()).toHaveLength(0);
  await expect
    .poll(() => screen.getByRole('link', { name: '受付時間' }).elements())
    .toHaveLength(1);
});
