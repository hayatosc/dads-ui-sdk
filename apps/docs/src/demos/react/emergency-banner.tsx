import { EmergencyBanner } from '@dads-ui/react/emergency-banner';

export default function EmergencyBannerDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">リンク付き</h2>
        <EmergencyBanner
          heading="大雨に伴う避難指示の発令"
          headingAs="h3"
          timestamp={{ dateTime: '2026-09-01T14:00', label: '2026年9月1日 14:00 更新' }}
          action={{ href: '#shelters', label: '開設中の避難所一覧を確認する' }}
        >
          <p>
            河川の増水により対象地域に避難指示（警戒レベル
            4）を発令しました。最新の気象情報と避難経路を確認し、速やかに安全な場所へ移動してください。
          </p>
        </EmergencyBanner>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">リンクなし</h2>
        <EmergencyBanner heading="オンライン申請システムの緊急メンテナンス" headingAs="h3">
          <p>
            通信障害の復旧作業のため、本日 21:00 から 22:30
            の間、すべての電子申請サービスを一時停止します。
          </p>
        </EmergencyBanner>
      </section>
    </div>
  );
}
