'use client';

import { useRef, useState, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { NotificationBanner, NotificationBannerStatus } from '@dads-ui/react/notification-banner';

const noticeKey = 'dads-example:counter-hours:2026-09';
const noticeChanged = 'dads-example:counter-hours-changed';

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(noticeChanged, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(noticeChanged, onChange);
  };
}

function isDismissed() {
  return localStorage.getItem(noticeKey) === 'dismissed';
}

export default function NotificationBannerExample() {
  const dismissed = useSyncExternalStore(subscribe, isDismissed, () => false);
  const [status, setStatus] = useState('');
  const restore = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  function changeVisibility(hide: boolean) {
    if (hide) localStorage.setItem(noticeKey, 'dismissed');
    else localStorage.removeItem(noticeKey);
    flushSync(() => {
      window.dispatchEvent(new Event(noticeChanged));
      setStatus(
        hide ? 'お知らせを閉じました。' : 'お知らせを再表示しました。受付時間を変更します。',
      );
    });
    (hide ? restore : close).current?.focus();
  }
  return (
    <>
      <NotificationBannerStatus>{status}</NotificationBannerStatus>
      {dismissed ? (
        <button type="button" ref={restore} onClick={() => changeVisibility(false)}>
          お知らせを再表示する
        </button>
      ) : (
        <NotificationBanner
          heading="受付時間を変更します"
          type="info-1"
          timestamp={{ dateTime: '2026-09-01', label: '2026年9月1日' }}
          href="#counter-hours"
          linkLabel="新しい受付時間を確認する"
          onDismiss={() => changeVisibility(true)}
          closeRef={close}
        >
          <p>来庁前に新しい受付時間をご確認ください。</p>
        </NotificationBanner>
      )}
      <NotificationBanner type="success" heading="申請を受け付けました">
        <p>控えを保管してください。</p>
      </NotificationBanner>
      <NotificationBanner type="error" heading="申請を送信できませんでした">
        <p>入力内容を確認してください。</p>
      </NotificationBanner>
      <NotificationBanner type="warning" heading="申請期限が近づいています">
        <p>期限までに手続きを完了してください。</p>
      </NotificationBanner>
      <NotificationBanner type="info-2" heading="必要書類をご案内します">
        <p>本人確認書類をご用意ください。</p>
      </NotificationBanner>
      <section id="counter-hours" tabIndex={-1}>
        <h2>新しい受付時間</h2>
        <p>平日9時から17時まで</p>
      </section>
    </>
  );
}
