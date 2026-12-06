import { Blockquote } from '@dads-ui/react/blockquote';
import { List } from '@dads-ui/react/list';

const constitutionUrl = 'https://laws.e-gov.go.jp/law/321CONSTITUTION';

export default function BlockquoteDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">基本</h2>
        <figure className="space-y-3">
          <Blockquote cite={constitutionUrl}>
            <p>
              すべて国民は、個人として尊重される。生命、自由及び幸福追求に対する国民の権利については、公共の福祉に反しない限り、立法その他の国政の上で、最大の尊重を必要とする。
            </p>
          </Blockquote>
          <figcaption>
            出典：
            <cite>
              <a href={constitutionUrl}>日本国憲法 第十三条</a>
            </cite>
          </figcaption>
        </figure>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">複数段落・リスト入り</h2>
        <Blockquote>
          <p>オンライン申請の手続きにあたっては、次の事項をあらかじめご確認ください。</p>
          <List>
            <li>申請内容に誤りがないか、送信前の確認画面で十分にご確認ください。</li>
            <li>添付書類は鮮明に撮影・スキャンし、文字が判読できる形式で提出してください。</li>
            <li>受付完了後に発行される到達番号は、審査完了まで大切に保管してください。</li>
          </List>
          <p>ご不明な点がある場合は、担当窓口までお問い合わせください。</p>
        </Blockquote>
      </section>
    </div>
  );
}
