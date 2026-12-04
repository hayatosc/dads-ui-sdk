import { EmergencyBanner } from '@dads-ui/react/emergency-banner';

export default function EmergencyBannerDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">
          基本（見出し・更新日時・本文・アクションリンク）
        </h2>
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
        <h2 className="text-base font-bold text-dads-gray-800">
          新規タブで開くアクションリンク付き
        </h2>
        <EmergencyBanner
          heading="台風接近に伴う土砂災害警戒情報"
          headingAs="h3"
          timestamp={{ dateTime: '2026-09-01T18:30', label: '2026年9月1日 18:30 更新' }}
          action={{
            href: '#hazard-map',
            label: '防災ポータルでハザードマップを確認する',
            newTab: true,
          }}
        >
          <p>
            山間部および急傾斜地周辺で土砂災害の危険度が高まっています。暗くなる前に早めの避難行動をとってください。
          </p>
        </EmergencyBanner>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">アクションリンクなし</h2>
        <EmergencyBanner
          heading="水道管破損に伴う断水のお知らせ"
          headingAs="h3"
          timestamp={{ dateTime: '2026-09-02T09:15', label: '2026年9月2日 09:15 更新' }}
        >
          <p>
            中央区の一部地域において水道管の破損が発生し、現在断水しています。復旧作業を進めており、15:00
            頃の通水を予定しています。給水車は区役所前広場と中央小学校に配置しています。
          </p>
        </EmergencyBanner>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">見出しと本文のみの最小構成</h2>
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
