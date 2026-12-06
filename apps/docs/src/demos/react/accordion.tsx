import { Accordion } from '@dads-ui/react/accordion';

export default function AccordionDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">基本</h2>
        <Accordion summary="マイナンバーカードの受け取りには予約が必要ですか？" headingAs="h3">
          <p>
            混雑緩和のため、事前の来庁予約をお願いしています。交付通知書に記載された予約サイトまたは専用ダイヤルからお申し込みください。
          </p>
        </Accordion>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">複数項目の積み上げ</h2>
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
    </div>
  );
}
