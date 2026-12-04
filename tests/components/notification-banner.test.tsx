import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { NotificationBanner } from '@dads-ui/react/notification-banner';
import NotificationBannerExample from '../../apps/docs/src/examples/react/notification-banner';

// Isolate localStorage per test so parallel browser workers sharing an origin cannot race on the example key.
function isolateStorage() {
  const store = new Map<string, string>();
  const getItem = vi
    .spyOn(Storage.prototype, 'getItem')
    .mockImplementation((key) => store.get(key) ?? null);
  const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation((key, value) => {
    store.set(key, String(value));
  });
  const removeItem = vi.spyOn(Storage.prototype, 'removeItem').mockImplementation((key) => {
    store.delete(key);
  });
  return () => {
    getItem.mockRestore();
    setItem.mockRestore();
    removeItem.mockRestore();
  };
}

for (const [type, icon, title, message] of [
  ['success', '成功', '申請を受け付けました', '控えを保管してください。'],
  ['error', 'エラー', '申請を送信できませんでした', '入力内容を確認してください。'],
  ['warning', '警告', '申請期限が近づいています', '期限までに手続きを完了してください。'],
  [
    'info-1',
    'インフォメーション',
    '受付時間を変更します',
    '来庁前に新しい受付時間をご確認ください。',
  ],
  ['info-2', 'インフォメーション', '必要書類をご案内します', '本人確認書類をご用意ください。'],
] as const) {
  test(`${type} exposes a heading, named severity icon and message`, async () => {
    const screen = await render(
      <NotificationBanner type={type} heading={title}>
        {message}
      </NotificationBanner>,
    );
    const name = `${icon} ${title}`;
    const region = screen.getByRole('region', { name, exact: true });
    await expect.element(region).toHaveAttribute('data-type', type);
    const heading = region.getByRole('heading', { name, exact: true, level: 2 });
    await expect.element(heading.getByRole('img', { name: icon, exact: true })).toBeVisible();
    await expect.element(region.getByText(message, { exact: true })).toBeVisible();
  });
}

test('keeps the action palette local and above normal stylesheet declarations', async () => {
  const restoreStorage = isolateStorage();
  const styles: HTMLStyleElement[] = [];
  const addStyle = (content: string) => {
    const tag = document.createElement('style');
    tag.textContent = content;
    document.head.append(tag);
    styles.push(tag);
  };
  try {
    const screen = await render(<NotificationBannerExample />);
    const link = screen.getByRole('link', { name: '新しい受付時間を確認する' });
    // Move the pointer outside the stretched-link banner so a leftover hover from an earlier test does not trigger :hover.
    await screen.getByRole('heading', { name: '新しい受付時間' }).hover();
    await expect.element(link).toHaveStyle({ backgroundColor: 'rgb(0, 23, 193)' });
    addStyle('section[data-style][aria-labelledby] > div:has(> a) { --color-key-900: red; }');
    await expect.element(link).toHaveStyle({ backgroundColor: 'rgb(0, 23, 193)' });
    addStyle('section[data-style][aria-labelledby] { --color-primitive-blue-900: green; }');
    await expect.element(link).toHaveStyle({ backgroundColor: 'rgb(0, 128, 0)' });
  } finally {
    for (const tag of styles) tag.remove();
    restoreStorage();
  }
});

test('preserves physical heading margins in vertical writing', async () => {
  const restoreStorage = isolateStorage();
  const tag = document.createElement('style');
  tag.textContent =
    '@layer components { section[data-style][aria-labelledby] > :is(h2, h3, h4, h5, h6) { writing-mode: vertical-rl; margin: 12px; } }';
  try {
    const screen = await render(<NotificationBannerExample />);
    const heading = screen.getByRole('heading', { name: /受付時間を変更します/ });
    await expect.element(heading).toBeVisible();
    document.head.append(tag);
    await expect.element(heading).toHaveStyle({
      marginTop: '0px',
      marginBottom: '0px',
      marginLeft: '12px',
      marginRight: '12px',
    });
  } finally {
    tag.remove();
    restoreStorage();
  }
});

test('announces dismissal, remembers it and supports keyboard restoration', async () => {
  const originalUrl = window.location.href;
  const restoreStorage = isolateStorage();
  try {
    const screen = await render(<NotificationBannerExample />);
    const banner = screen.getByRole('region', { name: /受付時間を変更します/ });
    await expect.element(banner.getByRole('img', { name: 'インフォメーション' })).toBeVisible();
    await expect.element(banner).toHaveStyle({ borderTopWidth: '3px', borderRadius: '12px' });
    const link = banner.getByRole('link', { name: '新しい受付時間を確認する' });
    expect(document.activeElement).toBe(document.body);
    await expect.element(link).toHaveStyle({ minHeight: '48px' });
    await banner.getByText('来庁前に新しい受付時間をご確認ください。').click({ force: true });
    expect(window.location.hash).toBe('#counter-hours');
    const close = banner.getByRole('button', { name: '閉じる' });
    const linkEl = link.element();
    if (!(linkEl instanceof HTMLElement)) throw new Error('Expected HTMLElement');
    linkEl.focus();
    await userEvent.tab({ shift: true });
    await expect.element(close).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect.element(screen.getByRole('status')).toHaveTextContent('お知らせを閉じました。');
    const restore = screen.getByRole('button', { name: 'お知らせを再表示する' });
    await expect.element(restore).toHaveFocus();
    await screen.unmount();

    const reloaded = await render(<NotificationBannerExample />);
    const reloadedBanner = reloaded.getByRole('region', { name: /受付時間を変更します/ });
    const reloadedRestore = reloaded.getByRole('button', { name: 'お知らせを再表示する' });
    await expect.element(reloadedBanner).not.toBeInTheDocument();
    const restoreEl = reloadedRestore.element();
    if (!(restoreEl instanceof HTMLElement)) throw new Error('Expected HTMLElement');
    restoreEl.focus();
    await userEvent.keyboard('{Enter}');
    await expect.element(reloadedBanner).toBeVisible();
    await expect.element(reloadedBanner.getByRole('button', { name: '閉じる' })).toHaveFocus();
    await expect
      .element(reloaded.getByRole('status'))
      .toHaveTextContent('お知らせを再表示しました。受付時間を変更します。');
  } finally {
    restoreStorage();
    window.history.replaceState(window.history.state, '', originalUrl);
  }
});
