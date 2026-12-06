import { Toc } from '@dads-ui/react/toc';
import type { TocItem } from '@dads-ui/react/toc';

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
        <h2 className="text-base font-bold text-solid-gray-800">入れ子構成</h2>
        <Toc heading="手続きガイドの目次" level="h3" items={nestedItems} />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">点線枠</h2>
        <Toc heading="制度概要の目次" level="h3" border="dotted" items={dottedBorderItems} />
      </section>
    </div>
  );
}
