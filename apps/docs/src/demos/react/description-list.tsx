import { DescriptionList, DescriptionListItem } from '@dads-ui/react/description-list';

const infoIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2Zm1 15h-2v-6h2v6Zm0-8h-2V7h2v2Z" />
  </svg>
);

export default function DescriptionListDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">マーカーなし（デフォルト）</h2>
        <DescriptionList>
          <DescriptionListItem term="受付窓口">市民センター 1 階 総合窓口</DescriptionListItem>
          <DescriptionListItem term="受付時間">
            平日 8:30〜17:15（祝日・年末年始を除く）
          </DescriptionListItem>
          <DescriptionListItem term="手数料">
            1 通につき 300 円（オンライン申請は 200 円）
          </DescriptionListItem>
        </DescriptionList>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">箇条書きマーカー</h2>
        <DescriptionList marker="bullet">
          <DescriptionListItem term="対象者">
            市内に住民票があり、マイナンバーカードを保有している方
          </DescriptionListItem>
          <DescriptionListItem term="必要書類">
            マイナンバーカードおよび署名用電子証明書の暗証番号（英数字 6〜16 文字）
          </DescriptionListItem>
          <DescriptionListItem term="交付までの目安">
            申請受付から 3 営業日以内に登録住所へ郵送します。
          </DescriptionListItem>
        </DescriptionList>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">カスタムマーカー（テキスト）</h2>
        <DescriptionList marker="custom">
          <DescriptionListItem marker="※1" term="本人確認書類の範囲">
            運転免許証、パスポート、マイナンバーカードなど顔写真付きの官公署発行書類 1
            点をご提示ください。
          </DescriptionListItem>
          <DescriptionListItem marker="※2" term="代理人による申請">
            同一世帯以外の方が申請する場合は、委任状と代理人の本人確認書類が必要です。
          </DescriptionListItem>
          <DescriptionListItem marker="※3" term="郵送申請の返信用封筒">
            返送先住所を記入し、必要な額の切手を貼付した封筒を同封してください。
          </DescriptionListItem>
        </DescriptionList>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">カスタムアイコンマーカー</h2>
        <DescriptionList marker="custom">
          <DescriptionListItem marker={infoIcon} term="オンライン申請の停止時間帯">
            システム保守のため、毎月第 3 日曜日の 2:00〜5:00 は一時的に利用できません。
          </DescriptionListItem>
          <DescriptionListItem marker={infoIcon} term="お問い合わせ先">
            代表電話 03-0000-0000（音声案内に従い、証明発行担当の番号を選択してください）
          </DescriptionListItem>
        </DescriptionList>
      </section>
    </div>
  );
}
