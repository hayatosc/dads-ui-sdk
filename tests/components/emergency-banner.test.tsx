import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import EmergencyBannerExample from '../../apps/docs/src/examples/react/emergency-banner';

test('identifies the non-dismissible alert and links only the explicit action', async () => {
  const originalUrl = window.location.href;
  try {
    const screen = await render(<EmergencyBannerExample />);
    const article = screen.getByRole('article', { name: '【緊急】訓練による窓口閉鎖のお知らせ' });
    const heading = article.getByRole('heading', {
      name: '【緊急】訓練による窓口閉鎖のお知らせ',
      level: 2,
    });
    const message = article.getByText('防災訓練のため、本庁舎の窓口を一時閉鎖しています。');
    const link = article.getByRole('link', { name: '臨時窓口を確認する' });
    await expect.element(heading).toBeVisible();
    expect(
      [heading.element(), message.element(), link.element()].map((el) => el.textContent),
    ).toEqual([
      '【緊急】訓練による窓口閉鎖のお知らせ',
      '防災訓練のため、本庁舎の窓口を一時閉鎖しています。',
      '臨時窓口を確認する',
    ]);
    expect(
      heading.element().compareDocumentPosition(message.element()) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      message.element().compareDocumentPosition(link.element()) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(article.element().querySelector('time')).toHaveAttribute(
      'datetime',
      '2026-09-01T09:00:00+09:00',
    );
    await expect.element(article).toHaveStyle({
      borderTopWidth: '6px',
      borderTopColor: 'rgb(251, 91, 1)',
    });
    expect(article.getByRole('button').elements()).toHaveLength(0);
    await message.click();
    expect(window.location.href).not.toMatch(/#temporary-counter$/);
    link.element().focus();
    await userEvent.keyboard('{Enter}');
    const destination = screen.container.querySelector('#temporary-counter');
    if (!(destination instanceof HTMLElement)) {
      throw new Error('Expected #temporary-counter destination');
    }
    await expect.element(destination).toHaveFocus();
    await expect.poll(() => window.location.href).toMatch(/#temporary-counter$/);
  } finally {
    window.history.replaceState(window.history.state, '', originalUrl);
  }
});
