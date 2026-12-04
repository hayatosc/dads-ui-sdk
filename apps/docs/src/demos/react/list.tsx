import { List } from '@dads-ui/react/list';

const spacings = [0, 4, 8, 12] as const;

export default function ListDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">箇条書き</h2>
        <List>
          <li>本人確認書類（マイナンバーカード、運転免許証、パスポートなど）</li>
          <li>印鑑登録証（印鑑登録証明書を窓口で取得する場合）</li>
          <li>委任状（代理人が申請手続きを行う場合）</li>
        </List>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">番号付きリスト</h2>
        <List marker="number">
          <li>
            <span>1.</span>
            オンライン申請フォームに必要事項を入力します。
          </li>
          <li>
            <span>2.</span>
            マイナンバーカードを読み取り、電子署名を付与します。
          </li>
          <li>
            <span>3.</span>
            申請を送信し、受付完了メールに記載された到達番号を控えます。
          </li>
        </List>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">カスタムマーカー形式</h2>
        <div className="space-y-4">
          <List marker="number">
            <li>
              <span>(1)</span>
              申請日時点で市内に住民登録があること
            </li>
            <li>
              <span>(2)</span>
              世帯全員の市税に滞納がないこと
            </li>
            <li>
              <span>(3)</span>
              対象期間内に所定の申請書を提出していること
            </li>
          </List>

          <List marker="number">
            <li>
              <span>※1</span>
              郵送による申請の場合は、消印有効として取り扱います。
            </li>
            <li>
              <span>※2</span>
              不備がある場合は、担当者から電話またはメールでご連絡します。
            </li>
          </List>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">リンク付き番号リスト</h2>
        <List marker="number">
          <li>
            <a href="#step-prepare">
              <span>1.</span>
              必要書類と事前準備の確認
            </a>
          </li>
          <li>
            <a href="#step-apply">
              <span>2.</span>
              電子申請フォームからの申し込み
            </a>
          </li>
          <li>
            <a href="#step-receive">
              <span>3.</span>
              審査結果の確認と証明書の受け取り
            </a>
          </li>
        </List>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">入れ子リスト</h2>
        <List>
          <li>
            窓口での手続きに必要なもの
            <List>
              <li>来庁者の本人確認書類</li>
              <li>
                届出書または申請書
                <List marker="number">
                  <li>
                    <span>1.</span>
                    転入届（転出証明書を添付）
                  </li>
                  <li>
                    <span>2.</span>
                    国民健康保険の加入届
                  </li>
                </List>
              </li>
            </List>
          </li>
          <li>手数料（現金またはキャッシュレス決済に対応しています）</li>
        </List>
      </section>

      <section className="space-y-4">
        <h2 className="text-base font-bold text-dads-gray-800">行間バリエーション</h2>
        <div className="space-y-4">
          {spacings.map((spacing) => (
            <div key={spacing} className="space-y-1">
              <h3 className="text-sm font-bold text-dads-gray-700">spacing={spacing}</h3>
              <List spacing={spacing}>
                <li>住民票の写しの交付申請</li>
                <li>戸籍全部事項証明書の交付申請</li>
                <li>課税・非課税証明書の交付申請</li>
              </List>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
