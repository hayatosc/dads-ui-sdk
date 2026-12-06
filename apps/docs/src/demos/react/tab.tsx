'use client';

import { useState } from 'react';
import { Tab } from '@dads-ui/react/tab';

const procedureItems = [
  {
    value: 'overview',
    label: '概要',
    panel: (
      <p>オンラインで住民票の写しを請求できます。マイナンバーカードとスマートフォンが必要です。</p>
    ),
  },
  {
    value: 'requirements',
    label: '必要なもの',
    panel: (
      <p>
        有効な利用者証明用電子証明書が格納されたマイナンバーカードと、手数料の決済手段をご用意ください。
      </p>
    ),
  },
  {
    value: 'fees',
    label: '手数料',
    panel: <p>1通あたり300円です。郵送をご希望の場合は別途郵送料がかかります。</p>,
  },
  {
    value: 'postal',
    label: '郵送申請（準備中）',
    panel: null,
    disabled: true,
  },
];

const linkTabItems = [
  { value: 'overview', label: '制度の概要', href: '#tab-links-overview' },
  { value: 'eligibility', label: '対象となる方', href: '#tab-links-eligibility' },
  { value: 'forms', label: '申請書・様式', href: '#tab-links-forms' },
];

const floorItems = [
  {
    value: 'floor1',
    label: '1階',
    panel: <p>総合案内、市民課（住民票・戸籍）、マイナンバーカード交付窓口があります。</p>,
  },
  {
    value: 'floor2',
    label: '2階',
    panel: <p>子育て支援課、国民健康保険課、税務証明窓口があります。</p>,
  },
  {
    value: 'floor3',
    label: '3階',
    panel: <p>都市計画課、防災危機管理課、多目的会議室があります。</p>,
  },
];

export default function TabDemo() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">基本</h2>
        <Tab
          mode="application"
          label="手続き案内"
          position="top"
          value={activeTab}
          onValueChange={(value) => {
            if (value) setActiveTab(value);
          }}
          items={procedureItems}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">リンクリスト</h2>
        <Tab
          mode="links"
          label="関連ページナビゲーション"
          currentValue="overview"
          items={linkTabItems}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">左配置</h2>
        <Tab mode="application" label="庁舎案内" position="left" items={floorItems} />
      </section>
    </div>
  );
}
