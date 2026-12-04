'use client';

import { useState } from 'react';
import { Button } from '@dads-ui/react/button';
import { NotificationBanner } from '@dads-ui/react/notification-banner';

const bannerTypes = [
  {
    type: 'info-1',
    heading: 'システムメンテナンスのお知らせ',
    body: '9 月 10 日（木）2:00〜5:00 はオンライン申請サービスを一時停止します。',
  },
  {
    type: 'info-2',
    heading: '窓口の受付時間変更について',
    body: '来月より毎週水曜日は 19:00 まで窓口受付を延長します。',
  },
  {
    type: 'success',
    heading: '申請を受け付けました',
    body: '到達番号を控えて保管してください。審査結果はメールでお知らせします。',
  },
  {
    type: 'warning',
    heading: '提出期限が近づいています',
    body: '今月末までに必要書類の添付と最終送信を完了してください。',
  },
  {
    type: 'error',
    heading: '入力内容に誤りがあります',
    body: '必須項目の未入力または形式の誤りを確認し、再度送信してください。',
  },
] as const;

export default function NotificationBannerDemo() {
  const [dismissed, setDismissed] = useState(false);

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h2 className="text-base font-bold text-dads-gray-800">スタンダード</h2>
        <div className="grid gap-4">
          {bannerTypes.map((item) => (
            <NotificationBanner
              key={`standard-${item.type}`}
              type={item.type}
              variant="standard"
              heading={item.heading}
              headingAs="h3"
            >
              <p>{item.body}</p>
            </NotificationBanner>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-base font-bold text-dads-gray-800">カラーチップ</h2>
        <div className="grid gap-4">
          {bannerTypes.map((item) => (
            <NotificationBanner
              key={`color-chip-${item.type}`}
              type={item.type}
              variant="color-chip"
              heading={item.heading}
              headingAs="h3"
            >
              <p>{item.body}</p>
            </NotificationBanner>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">日時・閉じるボタン付き</h2>
        {dismissed ? (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-dads-gray-700">バナーを閉じました。</p>
            <Button variant="outline" size="sm" onClick={() => setDismissed(false)}>
              バナーを再表示
            </Button>
          </div>
        ) : (
          <NotificationBanner
            type="info-1"
            variant="standard"
            heading="マイナポータル連携機能の更新"
            headingAs="h3"
            timestamp={{ dateTime: '2026-09-01', label: '2026年9月1日' }}
            onDismiss={() => setDismissed(true)}
          >
            <p>
              医療費通知データおよび控除証明書の自動連携に対応しました。初回利用時は同意画面から設定を行ってください。
            </p>
          </NotificationBanner>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">単一リンク付き</h2>
        <NotificationBanner
          type="info-2"
          variant="color-chip"
          heading="電子証明書の有効期限確認のお願い"
          headingAs="h3"
          timestamp={{ dateTime: '2026-09-05', label: '2026年9月5日' }}
          href="#certificate-renewal"
          linkLabel="更新手続きの詳細を確認する"
        >
          <p>
            有効期限を過ぎるとコンビニ交付やオンライン申請が利用できなくなります。お早めに更新手続きを行ってください。
          </p>
        </NotificationBanner>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">アクションボタン付き</h2>
        <NotificationBanner
          type="warning"
          variant="standard"
          heading="一時保存中の申請データがあります"
          headingAs="h3"
          timestamp={{ dateTime: '2026-09-08T10:30', label: '2026年9月8日 10:30' }}
          actions={
            <>
              <Button variant="solid-fill" size="sm">
                申請を再開する
              </Button>
              <Button variant="outline" size="sm">
                下書きを削除
              </Button>
            </>
          }
        >
          <p>入力途中の転入予約申請が保存されています。保存期限は作成から 14 日間です。</p>
        </NotificationBanner>
      </section>
    </div>
  );
}
