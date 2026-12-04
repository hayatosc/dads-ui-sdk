'use client';

import { useState } from 'react';
import { Accordion } from '@dads-ui/react/accordion';

export default function AccordionDemo() {
  const [expandedOpen, setExpandedOpen] = useState(true);

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">単体（基本）</h2>
        <Accordion summary="マイナンバーカードの受け取りには予約が必要ですか？" headingAs="h3">
          <p>
            混雑緩和のため、事前の来庁予約をお願いしています。交付通知書に記載された予約サイトまたは専用ダイヤルからお申し込みください。
          </p>
        </Accordion>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">複数の項目</h2>
        <div>
          <Accordion summary="転入届はいつまでに提出すればよいですか？" headingAs="h3">
            <p>新しい住所に住み始めた日から14日以内に、市区町村の窓口で手続きを行ってください。</p>
          </Accordion>
          <Accordion summary="住民票の写しはコンビニエンスストアで取得できますか？" headingAs="h3">
            <p>
              利用者証明用電子証明書が搭載されたマイナンバーカードをお持ちであれば、全国の対応店舗で取得できます。
            </p>
          </Accordion>
          <Accordion summary="代理人による印鑑登録は可能ですか？" headingAs="h3">
            <p>
              委任状および本人確認書類をご用意いただくことで手続きできます。ただし、照会書による本人確認のため即日交付はできません。
            </p>
          </Accordion>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">初期展開状態</h2>
        <Accordion
          summary="窓口の受付時間と持ち物について"
          headingAs="h3"
          open={expandedOpen}
          onToggle={(event) => setExpandedOpen(event.currentTarget.open)}
        >
          <p>平日の午前8時30分から午後5時15分まで受け付けています（祝日・年末年始を除く）。</p>
          <ul>
            <li>マイナンバーカードまたは運転免許証などの本人確認書類</li>
            <li>手続きに必要な通知書や申請書</li>
            <li>手数料（現金またはキャッシュレス決済に対応）</li>
          </ul>
        </Accordion>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">先頭へ戻るリンク付き</h2>
        <Accordion
          summary="オンライン申請の対象手続きと注意事項"
          headingAs="h3"
          backLinkLabel="「オンライン申請の対象手続きと注意事項」の先頭へ戻る"
        >
          <p>
            マイナポータルを利用することで、転出届や児童手当の現況届、住民票の写しの請求などを24時間いつでもオンラインで申請できます。
          </p>
          <p>
            申請にあたっては、有効な署名用電子証明書が格納されたマイナンバーカードと、カード読み取りに対応したスマートフォンまたはICカードリーダーが必要です。
          </p>
          <ul>
            <li>申請内容に不備がある場合は、登録したメールアドレスへ補正依頼をお送りします。</li>
            <li>システムメンテナンス中は一時的に手続きをご利用いただけない場合があります。</li>
            <li>
              手数料が必要な手続きは、申請完了後にクレジットカードまたは電子マネーで納付します。
            </li>
          </ul>
        </Accordion>
      </section>
    </div>
  );
}
