import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { NotificationBanner } from '@dads-ui/react/notification-banner';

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
