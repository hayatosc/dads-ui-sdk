import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { h, shallowRef } from 'vue';
import { NotificationBanner, NotificationBannerStatus } from '@dads-ui/vue/notification-banner';
import NotificationBannerExample from '../../apps/docs/src/examples/vue/notification-banner.vue';

const noticeKey = 'dads-example:counter-hours:2026-09';

test('NotificationBanner example labels each severity with its own heading and shows the message', async () => {
  localStorage.removeItem(noticeKey);
  const view = await render(NotificationBannerExample);
  const notices = [
    [
      'info-1',
      'インフォメーション',
      '受付時間を変更します',
      '来庁前に新しい受付時間をご確認ください。',
    ],
    ['success', '成功', '申請を受け付けました', '控えを保管してください。'],
    ['error', 'エラー', '申請を送信できませんでした', '入力内容を確認してください。'],
    ['warning', '警告', '申請期限が近づいています', '期限までに手続きを完了してください。'],
    ['info-2', 'インフォメーション', '必要書類をご案内します', '本人確認書類をご用意ください。'],
  ] as const;

  expect(document.activeElement).toBe(document.body);
  const headingIds = new Set<string>();
  for (const [type, label, title, message] of notices) {
    const name = `${label} ${title}`;
    const banner = view.getByRole('region', { name, exact: true });
    const heading = banner.getByRole('heading', { level: 2, name, exact: true });
    await expect.element(banner).toHaveAttribute('data-type', type);
    await expect.element(banner).toHaveAttribute('aria-labelledby', heading.element().id);
    await expect.element(heading.getByRole('img', { name: label, exact: true })).toBeVisible();
    await expect.element(banner.getByText(message, { exact: true })).toBeVisible();
    expect(
      banner.element().querySelector('[role="alert"], [role="status"], [aria-live]'),
    ).toBeNull();
    await expect.element(banner).not.toHaveAttribute('aria-live');
    if (type !== 'info-1') await expect.element(banner.getByRole('button')).not.toBeInTheDocument();
    headingIds.add(heading.element().id);
  }
  expect(headingIds.size).toBe(notices.length);
  await expect.element(view.getByRole('alert')).not.toBeInTheDocument();
  await expect
    .element(view.getByRole('region', { name: '警告 申請期限が近づいています' }))
    .toHaveStyle({ borderTopWidth: '2px' });
});

test('NotificationBanner example keeps the destination and close distinct and restores focus after changes', async () => {
  const url = window.location.href;
  localStorage.removeItem(noticeKey);
  try {
    const view = await render(NotificationBannerExample);
    const bannerName = 'インフォメーション 受付時間を変更します';
    const restoreName = 'お知らせを再表示する';
    const banner = view.getByRole('region', { name: bannerName });
    const close = banner.getByRole('button', { name: '閉じる' });
    const link = banner.getByRole('link', { name: '新しい受付時間を確認する' });
    const destination = view.getByRole('region', { name: '新しい受付時間', exact: true });
    const status = view.getByRole('status');
    const statusNode = status.element();
    expect(statusNode.textContent?.trim()).toBe('');
    await expect.element(status).toHaveAttribute('aria-atomic', 'true');
    expect(banner.element().contains(statusNode)).toBe(false);
    await expect.element(banner).toHaveStyle({ borderTopWidth: '3px', borderRadius: '12px' });
    const time = banner.getByText('2026年9月1日', { exact: true });
    expect(time.element().tagName).toBe('TIME');
    await expect.element(time).toHaveAttribute('datetime', '2026-09-01');
    await expect.element(link).toHaveAttribute('href', `#${destination.element().id}`);

    await userEvent.tab();
    await expect.element(close).toHaveFocus();
    await userEvent.tab();
    await expect.element(link).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect.element(destination).toHaveFocus();
    expect(window.location.hash).toBe('#counter-hours');
    window.history.replaceState(null, '', url);
    await banner.getByText('来庁前に新しい受付時間をご確認ください。').click({ force: true });
    expect(window.location.hash).toBe('#counter-hours');

    await userEvent.tab({ shift: true });
    await expect.element(link).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect.element(close).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect.element(banner).not.toBeInTheDocument();
    await expect.element(view.getByRole('button', { name: restoreName })).toHaveFocus();
    await expect.element(status).toHaveTextContent('お知らせを閉じました。');
    expect(status.element()).toBe(statusNode);
    await view.unmount();

    const reloaded = await render(NotificationBannerExample);
    const reloadedBanner = reloaded.getByRole('region', { name: bannerName });
    const reloadedStatus = reloaded.getByRole('status');
    const reloadedStatusNode = reloadedStatus.element();
    await expect.element(reloadedBanner).not.toBeInTheDocument();
    expect(reloadedStatusNode.textContent?.trim()).toBe('');
    expect(document.activeElement).toBe(document.body);
    await userEvent.tab();
    await expect.element(reloaded.getByRole('button', { name: restoreName })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect.element(reloadedBanner.getByRole('button', { name: '閉じる' })).toHaveFocus();
    await expect
      .element(reloadedStatus)
      .toHaveTextContent('お知らせを再表示しました。受付時間を変更します。');
    expect(reloadedStatus.element()).toBe(reloadedStatusNode);
    expect(localStorage.getItem(noticeKey)).toBeNull();
  } finally {
    localStorage.removeItem(noticeKey);
    window.history.replaceState(null, '', url);
  }
});

test('NotificationBanner example pointer dismissal focuses Restore without following the stretched link', async () => {
  const url = window.location.href;
  localStorage.removeItem(noticeKey);
  try {
    const view = await render(NotificationBannerExample);
    const banner = view.getByRole('region', { name: 'インフォメーション 受付時間を変更します' });
    const close = banner.getByRole('button', { name: '閉じる' });
    expect(window.location.hash).not.toBe('#counter-hours');

    await close.click();

    await expect.element(banner).not.toBeInTheDocument();
    await expect.element(view.getByRole('button', { name: 'お知らせを再表示する' })).toHaveFocus();
    expect(window.location.href).toBe(url);
  } finally {
    localStorage.removeItem(noticeKey);
    window.history.replaceState(null, '', url);
  }
});

test('NotificationBanner actions stay native, including a disabled action and a non-submit close button', async () => {
  const dismiss = vi.fn();
  const retry = vi.fn();
  const save = vi.fn();
  const submit = vi.fn((event: Event) => event.preventDefault());
  const view = await render({
    render: () =>
      h('form', { onSubmit: submit }, [
        h(
          NotificationBanner,
          {
            heading: '手続きのお知らせ',
            headingAs: 'h3',
            id: 'application-notice',
            class: ['rounded-none', { 'px-8': true }],
            dismissible: true,
            closeLabel: '手続きのお知らせを閉じる',
            onDismiss: dismiss,
          },
          {
            actions: () => [
              h('button', { type: 'button', disabled: true, onClick: retry }, '再試行'),
              h('button', { type: 'button', onClick: save }, '下書きを保存'),
            ],
          },
        ),
      ]),
  });
  const banner = view.getByRole('region', { name: 'インフォメーション 手続きのお知らせ' });
  const close = banner.getByRole('button', { name: '手続きのお知らせを閉じる' });
  const disabled = banner.getByRole('button', { name: '再試行' });
  const enabled = banner.getByRole('button', { name: '下書きを保存' });
  await expect.element(banner.getByRole('heading', { level: 3 })).toBeVisible();
  await expect.element(banner).toHaveAttribute('id', 'application-notice');
  await expect.element(banner).toHaveStyle({ borderRadius: '0px', paddingInline: '32px' });
  expect(banner.element().querySelector(':scope > div:not(:has(> a, > button))')).toBeNull();
  await expect.element(banner.getByRole('link')).not.toBeInTheDocument();
  await expect.element(close).toHaveAttribute('type', 'button');
  await expect.element(disabled).toHaveAttribute('disabled');
  await expect.element(disabled).toBeDisabled();

  await userEvent.tab();
  await expect.element(close).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  expect(dismiss).toHaveBeenCalledOnce();
  expect(submit).not.toHaveBeenCalled();
  await expect.element(close).toHaveFocus();
  await userEvent.tab();
  await expect.element(enabled).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  expect(save).toHaveBeenCalledOnce();
  expect(retry).not.toHaveBeenCalled();
  expect(dismiss).toHaveBeenCalledOnce();
});

test('NotificationBannerStatus updates a pre-mounted alert without changing focus', async () => {
  const message = shallowRef('');
  const view = await render({
    render: () =>
      h('div', [
        h(NotificationBannerStatus, { message: message.value, priority: 'assertive' }),
        h(
          'button',
          { type: 'button', onClick: () => (message.value = 'セッションが切断されました。') },
          '接続を確認',
        ),
      ]),
  });
  const alert = view.getByRole('alert');
  const node = alert.element();
  const check = view.getByRole('button', { name: '接続を確認' });
  expect(node.textContent?.trim()).toBe('');
  await expect.element(alert).toHaveAttribute('aria-atomic', 'true');
  await expect.element(view.getByRole('status')).not.toBeInTheDocument();

  await userEvent.tab();
  await expect.element(check).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect.element(alert).toHaveTextContent('セッションが切断されました。');
  expect(alert.element()).toBe(node);
  await expect.element(check).toHaveFocus();
});

test('NotificationBanner keeps the action palette local and above normal stylesheet declarations', async () => {
  localStorage.removeItem(noticeKey);
  const styles: HTMLStyleElement[] = [];
  const addStyle = (content: string) => {
    const tag = document.createElement('style');
    tag.textContent = content;
    document.head.append(tag);
    styles.push(tag);
  };
  try {
    const view = await render(NotificationBannerExample);
    const link = view.getByRole('link', { name: '新しい受付時間を確認する' });
    // Move the pointer outside the stretched-link banner so a leftover hover from an earlier test does not trigger :hover.
    await view.getByRole('heading', { name: '新しい受付時間' }).hover();
    await expect.element(link).toHaveStyle({ backgroundColor: 'rgb(0, 23, 193)' });
    addStyle('section[data-style][aria-labelledby] > div:has(> a) { --color-key-900: red; }');
    await expect.element(link).toHaveStyle({ backgroundColor: 'rgb(0, 23, 193)' });
    addStyle('section[data-style][aria-labelledby] { --color-primitive-blue-900: green; }');
    await expect.element(link).toHaveStyle({ backgroundColor: 'rgb(0, 128, 0)' });
  } finally {
    for (const tag of styles) tag.remove();
    localStorage.removeItem(noticeKey);
  }
});

test('NotificationBanner preserves physical heading margins in vertical writing', async () => {
  localStorage.removeItem(noticeKey);
  const tag = document.createElement('style');
  tag.textContent =
    '@layer components { section[data-style][aria-labelledby] > :is(h2, h3, h4, h5, h6) { writing-mode: vertical-rl; margin: 12px; } }';
  try {
    const view = await render(NotificationBannerExample);
    const heading = view.getByRole('heading', { name: /受付時間を変更します/ });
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
    localStorage.removeItem(noticeKey);
  }
});

test('NotificationBanner example follows dismissal in another tab without announcing or moving focus', async () => {
  localStorage.removeItem(noticeKey);
  // Another tab's write reaches this one only as a storage event, without the setItem call.
  const fromAnotherTab = (key: string | null, value: string | null) => {
    if (value === null) localStorage.removeItem(noticeKey);
    else localStorage.setItem(noticeKey, value);
    window.dispatchEvent(
      new StorageEvent('storage', { key, newValue: value, storageArea: localStorage }),
    );
  };
  try {
    const view = await render(NotificationBannerExample);
    const banner = view.getByRole('region', { name: /受付時間を変更します/ });
    const restore = view.getByRole('button', { name: 'お知らせを再表示する' });
    const status = view.getByRole('status');
    const link = banner.getByRole('link', { name: '新しい受付時間を確認する' });
    await expect.element(banner).toBeVisible();
    link.element().focus();

    fromAnotherTab(noticeKey, 'dismissed');
    await expect.element(banner).not.toBeInTheDocument();
    await expect.element(restore).toBeVisible();
    await expect.element(status).toBeEmptyDOMElement();
    expect(document.activeElement).toBe(document.body);

    fromAnotherTab(noticeKey, null);
    await expect.element(banner).toBeVisible();
    await expect.element(restore).not.toBeInTheDocument();
    await expect.element(status).toBeEmptyDOMElement();

    fromAnotherTab(noticeKey, 'dismissed');
    await expect.element(restore).toBeVisible();
    localStorage.clear();
    window.dispatchEvent(new StorageEvent('storage', { key: null, storageArea: localStorage }));
    await expect.element(banner).toBeVisible();
    await expect.element(status).toBeEmptyDOMElement();
  } finally {
    localStorage.removeItem(noticeKey);
  }
});
