import { DescriptionList, DescriptionListItem } from '@dads-ui/react/description-list';

export default function DescriptionListDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">マーカーなし</h2>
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
        <h2 className="text-base font-bold text-solid-gray-800">箇条書きマーカー</h2>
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
        <h2 className="text-base font-bold text-solid-gray-800">カスタムマーカー</h2>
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
    </div>
  );
}
