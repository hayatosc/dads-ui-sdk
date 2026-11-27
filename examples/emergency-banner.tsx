import { EmergencyBanner } from '@dads-ui/react/emergency-banner';

export default function EmergencyBannerExample() {
  return (
    <>
      <EmergencyBanner
        heading="訓練による窓口閉鎖のお知らせ"
        timestamp={{ dateTime: '2026-09-01T09:00:00+09:00', label: '2026年9月1日 9時00分' }}
        action={{ href: '#temporary-counter', label: '臨時窓口を確認する' }}
      >
        <p>防災訓練のため、本庁舎の窓口を一時閉鎖しています。</p>
      </EmergencyBanner>
      <section id="temporary-counter" tabIndex={-1}>
        <h2>臨時窓口のご案内</h2>
        <p>訓練中は別館の受付をご利用ください。</p>
      </section>
    </>
  );
}
