import { Blockquote } from '@dads-ui/react/blockquote';
import { List } from '@dads-ui/react/list';

const constitutionUrl = 'https://laws.e-gov.go.jp/law/321CONSTITUTION';
const accessibilityGuideUrl =
  'https://www.digital.go.jp/resources/introduction-to-web-accessibility-guidebook';

export default function BlockquoteDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">基本（出典付き）</h2>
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
        <h2 className="text-base font-bold text-dads-gray-800">複数段落</h2>
        <figure className="space-y-3">
          <Blockquote cite={accessibilityGuideUrl}>
            <p>
              ウェブアクセシビリティとは、年齢や身体的条件、利用環境にかかわらず、誰もがウェブサイトやウェブアプリケーションで提供される情報や機能を利用できることを意味します。
            </p>
            <p>
              行政機関や自治体が提供するオンライン手続きにおいては、すべての住民が必要な情報へ確実に到達できるよう、企画・設計の段階からアクセシビリティを組み込むことが求められます。
            </p>
            <p>
              継続的な検証と改善を行うことで、利用者にとって分かりやすく安心して使えるデジタルサービスを実現できます。
            </p>
          </Blockquote>
          <figcaption>
            出典：
            <cite>
              <a href={accessibilityGuideUrl}>ウェブアクセシビリティ導入ガイドブック</a>
            </cite>
            （抜粋）
          </figcaption>
        </figure>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">リストを含む引用</h2>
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
