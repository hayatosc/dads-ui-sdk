import { useState, type MouseEvent } from 'react';
import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import HorizontalMenuExample from '../../apps/docs/src/examples/react/horizontal-menu';

function HorizontalMenuHarness() {
  const [revision, setRevision] = useState(0);
  function handleClick(event: MouseEvent<HTMLDivElement>) {
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    const href = link?.getAttribute('href');
    if (!href?.startsWith('?')) return;
    event.preventDefault();
    history.replaceState(history.state, '', href);
    setRevision((n) => n + 1);
  }
  return (
    <div onClick={handleClick}>
      <main>
        <h1>横型メニュー</h1>
        <HorizontalMenuExample key={revision} />
      </main>
    </div>
  );
}

test('horizontal menu opens by activation, restores focus, and follows grouped links', async () => {
  const originalUrl = location.href;
  history.replaceState(history.state, '', '?component=horizontal-menu&section=forms');
  try {
    const screen = await render(<HorizontalMenuHarness />);
    const nav = screen.getByRole('navigation', { name: 'サイト内メニュー' });
    const home = nav.getByRole('link', { name: '利用案内' });
    const trigger = nav.getByRole('button', { name: '手続き' });
    await expect.element(home).toBeVisible();
    await userEvent.tab();
    await expect.element(home).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(location.search).toBe('?component=horizontal-menu');
    await expect.element(home).toHaveAttribute('aria-current', 'page');
    await expect.element(home).toHaveStyle({ minHeight: '64px' });
    await screen.getByRole('main').getByRole('heading', { level: 1 }).hover();
    expect(getComputedStyle(home.element(), '::after').borderBottomWidth).toBe('4px');
    expect(getComputedStyle(trigger.element(), '::after').borderBottomWidth).toBe('0px');
    await trigger.hover();
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
    trigger.element().focus();
    await userEvent.keyboard('{Enter}');
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
    const forms = screen.getByRole('link', { name: '申請書の一覧' });
    await expect.element(forms).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(forms).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect.element(forms).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(location.search).toBe('?component=horizontal-menu&section=forms');
    await expect.element(screen.getByRole('heading', { name: '申請書の一覧' })).toBeVisible();
    await trigger.click();
    await expect.element(forms).toHaveAttribute('aria-current', 'page');
    await screen.getByRole('main').getByRole('heading', { level: 1 }).click();
    await expect.element(forms).not.toBeInTheDocument();
  } finally {
    history.replaceState(history.state, '', originalUrl);
  }
});
