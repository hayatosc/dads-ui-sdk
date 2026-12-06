'use client';

import { HorizontalMenu } from '@dads-ui/react/horizontal-menu';

const homeIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M4 21V9l8-6 8 6v12h-6v-7h-4v7H4Z" />
  </svg>
);

const mixedItems = [
  { href: '#home', label: 'ホーム', icon: homeIcon },
  {
    id: 'procedures',
    label: 'くらし・手続き',
    links: [
      { href: '#residence', label: '住民票・戸籍' },
      { href: '#moving', label: '引っ越し・転入届' },
      { href: '#mynumber', label: 'マイナンバーカード' },
    ],
  },
  {
    id: 'childcare',
    label: '子育て・教育',
    links: [
      { href: '#allowance', label: '児童手当' },
      { href: '#nursery', label: '保育所・幼稚園' },
      { href: '#school', label: '小・中学校の手続き' },
    ],
  },
  { href: '#disaster', label: '防災・安全' },
  { href: '#contact', label: 'お問い合わせ' },
];

const linksOnlyItems = [
  { href: '#overview', label: '概要' },
  { href: '#services', label: 'オンライン手続き' },
  { href: '#news', label: 'お知らせ' },
  { href: '#faq', label: 'よくある質問' },
];

const submenuOnlyItems = [
  {
    id: 'life',
    label: '住民票・戸籍',
    links: [
      { href: '#residence-copy', label: '住民票の写しの請求' },
      { href: '#seal', label: '印鑑登録証明書' },
      { href: '#family-register', label: '戸籍謄本・抄本' },
    ],
  },
  {
    id: 'welfare',
    label: '子育て・福祉',
    links: [
      { href: '#childcare-allowance', label: '児童手当の申請' },
      { href: '#medical-aid', label: '子ども医療費助成' },
      { href: '#nursing-care', label: '介護保険の手続き' },
    ],
  },
  {
    id: 'tax',
    label: '税金・保険',
    links: [
      { href: '#resident-tax', label: '住民税の申告・納税' },
      { href: '#health-insurance', label: '国民健康保険' },
      { href: '#pension', label: '国民年金' },
    ],
  },
];

export default function HorizontalMenuDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">
          リンクとサブメニューの組み合わせ
        </h2>
        <HorizontalMenu label="主要メニュー" items={mixedItems} currentHref="#residence" />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">リンクのみ</h2>
        <HorizontalMenu
          label="カテゴリナビゲーション"
          items={linksOnlyItems}
          currentHref="#services"
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">サブメニューボタン</h2>
        <HorizontalMenu
          label="手続きメニュー"
          items={submenuOnlyItems}
          currentHref="#childcare-allowance"
        />
      </section>
    </div>
  );
}
