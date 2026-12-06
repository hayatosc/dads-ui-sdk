import { ChipLabel } from '@dads-ui/react/chip-label';
import { Disclosure } from '@dads-ui/react/disclosure';
import { NoticeBlock } from '@dads-ui/react/notice-block';

export default function NoticeBlockDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h2 className="text-base font-bold text-solid-gray-800">バリアント</h2>
        <div className="space-y-4">
          <NoticeBlock
            color="gray"
            variant="border-rounded"
            heading="郵送申請の受付期限について"
            headingAs="h3"
          >
            <p>
              郵送での申請書類は、締切日の当日消印有効として受け付けます。切手不足の場合は返送されることがありますのでご注意ください。
            </p>
          </NoticeBlock>

          <NoticeBlock
            color="light-blue"
            variant="fill-rounded"
            heading="オンライン申請のご案内"
            headingAs="h3"
          >
            <p>
              マイナンバーカードをお持ちの方は、窓口に来庁せずオンラインで手続きを完了できます。
            </p>
          </NoticeBlock>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-base font-bold text-solid-gray-800">
          チップラベル・ディスクロージャーとの組み合わせ
        </h2>
        <div className="space-y-4">
          <NoticeBlock
            color="gray"
            variant="border-solid"
            headingAs="h3"
            heading={
              <>
                <ChipLabel variant="outlined" color="light-blue">
                  補足
                </ChipLabel>
                電話番号の記入例
              </>
            }
          >
            <p>
              市外局番から半角数字とハイフンで入力してください（例：03-1234-5678）。日中につながる連絡先をご記入ください。
            </p>
          </NoticeBlock>

          <NoticeBlock
            color="light-blue"
            variant="fill-solid"
            heading="本人確認書類について"
            headingAs="h3"
          >
            <p>申請者の本人確認のため、有効期限内の公的書類をご提示ください。</p>
            <Disclosure summary="顔写真付きの書類をお持ちでない場合">
              <p>
                健康保険証、年金手帳、社員証などのうちいずれか 2
                点を組み合わせてご提示いただくことで本人確認が可能です。
              </p>
            </Disclosure>
          </NoticeBlock>
        </div>
      </section>
    </div>
  );
}
