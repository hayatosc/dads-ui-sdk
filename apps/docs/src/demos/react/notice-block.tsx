import { ChipLabel } from '@dads-ui/react/chip-label';
import { Disclosure } from '@dads-ui/react/disclosure';
import { NoticeBlock } from '@dads-ui/react/notice-block';

const noticeVariants = [
  { value: 'border-rounded', label: '枠線・角丸' },
  { value: 'border-solid', label: '枠線・左アクセント' },
  { value: 'fill-rounded', label: '塗りつぶし・角丸' },
  { value: 'fill-solid', label: '塗りつぶし・左アクセント' },
] as const;

export default function NoticeBlockDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h2 className="text-base font-bold text-dads-gray-800">グレー</h2>
        <div className="space-y-4">
          {noticeVariants.map((variant) => (
            <NoticeBlock
              key={`gray-${variant.value}`}
              color="gray"
              variant={variant.value}
              heading={variant.label}
              headingAs="h3"
            >
              <p>
                郵送での申請書類は、締切日の当日消印有効として受け付けます。切手不足の場合は返送されることがありますのでご注意ください。
              </p>
            </NoticeBlock>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-base font-bold text-dads-gray-800">ライトブルー</h2>
        <div className="space-y-4">
          {noticeVariants.map((variant) => (
            <NoticeBlock
              key={`light-blue-${variant.value}`}
              color="light-blue"
              variant={variant.value}
              heading={variant.label}
              headingAs="h3"
            >
              <p>
                マイナンバーカードをお持ちの方は、窓口に来庁せずオンラインで手続きを完了できます。
              </p>
            </NoticeBlock>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">見出しにチップラベルを含む場合</h2>
        <NoticeBlock
          color="light-blue"
          variant="fill-solid"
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
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">本文にチップラベルを含む場合</h2>
        <NoticeBlock color="gray" variant="border-rounded" heading="申請方法の目安" headingAs="h3">
          <p>
            <ChipLabel variant="filled-1" color="blue">
              オンライン
            </ChipLabel>{' '}
            24 時間いつでも申請でき、手数料が 100 円割引になります。
          </p>
          <p>
            <ChipLabel variant="outlined" color="gray">
              窓口・郵送
            </ChipLabel>{' '}
            受付から交付まで通常 5 営業日程度かかります。
          </p>
        </NoticeBlock>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">ディスクロージャーを含む場合</h2>
        <NoticeBlock
          color="light-blue"
          variant="border-solid"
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
      </section>
    </div>
  );
}
