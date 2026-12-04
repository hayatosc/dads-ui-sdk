import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import LanguageSelectorExample from '../../apps/docs/src/examples/react/language-selector';

const originalUrl = window.location.href;

afterEach(() => {
  window.history.replaceState(window.history.state, '', originalUrl);
});

test('closed arrows belong to the browser; Enter and Space toggle the language list', async () => {
  const screen = await render(<LanguageSelectorExample />);
  const trigger = screen.getByRole('button', { name: 'Language' });
  await expect.element(trigger).toBeVisible();
  await userEvent.tab();
  await expect.element(trigger).toHaveFocus();
  for (const key of ['ArrowDown', 'ArrowUp']) {
    let observed: KeyboardEvent | undefined;
    window.addEventListener(
      'keydown',
      (event) => {
        observed = event;
      },
      { capture: true, once: true, passive: true },
    );
    await userEvent.keyboard(`{${key}}`);
    expect(observed && [observed.isTrusted, observed.key, observed.defaultPrevented]).toEqual([
      true,
      key,
      false,
    ]);
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect.element(trigger).toHaveFocus();
    await expect.element(screen.getByRole('link', { name: '日本語' })).not.toBeInTheDocument();
  }
  const japanese = screen.getByRole('link', { name: '日本語' });
  const english = screen.getByRole('link', { name: 'English' });
  const korean = screen.getByRole('link', { name: '한국어' });
  await userEvent.keyboard('{Enter}');
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect.element(trigger).toHaveFocus();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(japanese).toHaveFocus();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(english).toHaveFocus();
  await userEvent.keyboard('{ArrowUp}');
  await expect.element(japanese).toHaveFocus();
  await userEvent.keyboard('{ArrowUp}');
  await expect.element(korean).toHaveFocus();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(japanese).toHaveFocus();
  await userEvent.keyboard('{End}');
  await expect.element(korean).toHaveFocus();
  await userEvent.keyboard('{Home}');
  await expect.element(japanese).toHaveFocus();
  await userEvent.keyboard('{Escape}');
  await expect.element(japanese).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
  await userEvent.keyboard(' ');
  await expect.element(trigger).toHaveFocus();
  await userEvent.keyboard('{ArrowUp}');
  await expect.element(korean).toHaveFocus();
  await userEvent.keyboard('{Escape}');
  await expect.element(trigger).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await userEvent.keyboard(' ');
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect.element(trigger).toHaveFocus();
});

test('language links expose autonyms, follow Tab order and navigate to their native destinations', async () => {
  const screen = await render(
    <main>
      <h1>ランゲージセレクター</h1>
      <LanguageSelectorExample />
      <a href="#back">部品の一覧に戻る</a>
    </main>,
  );
  const trigger = screen.getByRole('button', { name: 'Language' });
  const japanese = screen.getByRole('link', { name: '日本語' });
  const english = screen.getByRole('link', { name: 'English' });
  await expect.element(trigger).toHaveAttribute('lang', 'en');
  await expect.element(trigger).toHaveStyle({ minHeight: '36px' });
  const triggerEl = trigger.element();
  if (!(triggerEl instanceof HTMLElement)) throw new Error('Expected HTML trigger');
  triggerEl.focus();
  await userEvent.keyboard(' ');
  await expect.element(japanese).toHaveAttribute('aria-current', 'true');
  await expect.element(english).toHaveAttribute('href', '?component=language-selector&lang=en');
  await expect.element(english).toHaveAttribute('lang', 'en');
  await expect.element(english).toHaveAttribute('hreflang', 'en');
  await userEvent.tab();
  await expect.element(japanese).toHaveFocus();
  await userEvent.tab();
  await expect.element(english).toHaveFocus();
  await userEvent.keyboard('{End}');
  await userEvent.tab();
  await expect.element(screen.getByRole('link', { name: '部品の一覧に戻る' })).toHaveFocus();
  await expect.element(english).not.toBeInTheDocument();
  await trigger.click();
  await expect.element(english).toBeVisible();
  await screen.getByRole('heading', { level: 1 }).click();
  await expect.element(english).not.toBeInTheDocument();

  let navigatedHref: string | null = null;
  const interceptNavigation = (event: MouseEvent) => {
    if (event.defaultPrevented) return;
    const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (anchor instanceof HTMLAnchorElement) {
      event.preventDefault();
      navigatedHref = anchor.getAttribute('href');
      window.history.pushState(null, '', anchor.href);
    }
  };
  window.addEventListener('click', interceptNavigation);
  try {
    triggerEl.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{ArrowDown}');
    await expect.element(english).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(navigatedHref).toBe('?component=language-selector&lang=en');
    expect(window.location.search).toBe('?component=language-selector&lang=en');
  } finally {
    window.removeEventListener('click', interceptNavigation);
  }

  await screen.unmount();
  const reloaded = await render(<LanguageSelectorExample />);
  await expect
    .element(reloaded.getByRole('heading', { name: 'Visitor information' }))
    .toHaveAttribute('lang', 'en');
  await reloaded.getByRole('button', { name: 'Language' }).click();
  await expect
    .element(reloaded.getByRole('link', { name: 'English' }))
    .toHaveAttribute('aria-current', 'true');
  await expect
    .element(reloaded.getByRole('link', { name: '日本語' }))
    .not.toHaveAttribute('aria-current', 'true');
});
