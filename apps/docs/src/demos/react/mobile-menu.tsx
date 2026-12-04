'use client';

import { MobileMenu } from '@dads-ui/react/mobile-menu';

const navigationItems = [
  { id: 'home', label: 'ホーム', href: '#home' },
  {
    id: 'procedures',
    label: 'くらし・手続き',
    links: [
      { id: 'residence', label: '住民票の写しの請求', href: '#residence', current: true },
      { id: 'moving', label: '引っ越し・転入届', href: '#moving' },
      { id: 'mynumber', label: 'マイナンバーカード', href: '#mynumber' },
      { id: 'seal', label: '印鑑登録証明書', href: '#seal' },
    ],
  },
  {
    id: 'childcare',
    label: '子育て・教育',
    links: [
      { id: 'allowance', label: '児童手当の申請', href: '#allowance' },
      { id: 'nursery', label: '保育所の利用案内', href: '#nursery' },
      { id: 'medical-aid', label: '子ども医療費助成', href: '#medical-aid' },
    ],
  },
  {
    id: 'disaster',
    label: '防災・安全',
    links: [
      { id: 'shelters', label: '指定避難所一覧', href: '#shelters' },
      { id: 'hazard-map', label: 'ハザードマップ', href: '#hazard-map' },
    ],
  },
  { id: 'contact', label: 'お問い合わせ', href: '#contact' },
];

export default function MobileMenuDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">ドリルダウン階層ナビゲーション</h2>
        <MobileMenu
          label="ドリルダウンメニュー"
          mode="drill-down"
          placement="right"
          items={navigationItems}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">インライン展開ナビゲーション</h2>
        <MobileMenu
          label="展開式メニュー"
          mode="inline"
          placement="right"
          items={navigationItems}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">配置バリエーション</h2>
        <div className="flex flex-wrap items-center gap-4">
          <MobileMenu
            label="左から開く"
            mode="drill-down"
            placement="left"
            items={navigationItems}
          />
          <MobileMenu label="全画面で開く" mode="inline" placement="full" items={navigationItems} />
        </div>
      </section>
    </div>
  );
}
