import { Toc } from '@dads-ui/react/toc';
import type { TocItem } from '@dads-ui/react/toc';

const flatItems: readonly TocItem[] = [
  { targetId: 'flat-overview', label: '制度の概要' },
  { targetId: 'flat-eligibility', label: '対象となる方' },
  { targetId: 'flat-procedure', label: '申請の手順' },
  { targetId: 'flat-contact', label: 'お問い合わせ先' },
];

const nestedItems: readonly TocItem[] = [
  {
    targetId: 'nested-application',
    label: '1. オンライン申請の準備',
    items: [
      { targetId: 'nested-mynumber', label: 'マイナンバーカードの準備' },
      {
        targetId: 'nested-documents',
        label: '添付書類の確認',
        items: [
          { targetId: 'nested-identity', label: '本人確認書類の形式' },
          { targetId: 'nested-proxy', label: '代理人が申請する場合' },
        ],
      },
    ],
  },
  {
    targetId: 'nested-submit',
    label: '2. 申請から交付までの流れ',
    items: [
      { targetId: 'nested-review', label: '審査と補正通知について' },
      { targetId: 'nested-receive', label: '証明書の受け取り方法' },
    ],
  },
  { targetId: 'nested-faq', label: '3. よくある質問' },
];

const solidBorderItems: readonly TocItem[] = [
  {
    targetId: 'solid-move',
    label: '転入・転出の手続き',
    items: [
      { targetId: 'solid-within', label: '市外からの転入届' },
      { targetId: 'solid-out', label: '市外への転出届' },
    ],
  },
  { targetId: 'solid-hours', label: '窓口の受付時間' },
  { targetId: 'solid-access', label: '庁舎へのアクセス' },
];

const dottedBorderItems: readonly TocItem[] = [
  {
    targetId: 'dotted-support',
    label: '子育て支援制度一覧',
    items: [
      { targetId: 'dotted-allowance', label: '児童手当の支給' },
      { targetId: 'dotted-medical', label: '子ども医療費助成' },
    ],
  },
  { targetId: 'dotted-consultation', label: '相談窓口のご案内' },
];

export default function TocDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">基本（フラット・枠線なし）</h2>
        <Toc heading="このページの目次" level="h3" items={flatItems} />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">入れ子構造（階層付き）</h2>
        <Toc heading="手続きガイドの目次" level="h3" items={nestedItems} />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">実線枠</h2>
        <Toc heading="申請案内の目次" level="h3" border="solid" items={solidBorderItems} />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">点線枠</h2>
        <Toc heading="制度概要の目次" level="h3" border="dotted" items={dottedBorderItems} />
      </section>
    </div>
  );
}
