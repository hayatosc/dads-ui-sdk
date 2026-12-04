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
];

const disabledTabItems = [
  {
    value: 'online',
    label: 'オンライン申請',
    panel: <p>マイナポータルから24時間いつでも申請できます。</p>,
  },
  {
    value: 'counter',
    label: '窓口申請',
    panel: <p>平日午前8時30分から午後5時15分まで本庁舎1階で受け付けています。</p>,
  },
  {
    value: 'postal',
    label: '郵送申請（準備中）',
    panel: null,
    disabled: true,
  },
];

const serviceTabItems = [
  {
    value: 'before',
    label: '申請前',
    panel: <p>必要書類と対象条件を確認のうえ、申請画面へ進んでください。</p>,
  },
  {
    value: 'after',
    label: '申請後',
    panel: <p>発行された受付番号を控えて保管し、審査完了の通知をお待ちください。</p>,
  },
  {
    value: 'inquiry',
    label: '問い合わせ',
    panel: <p>手続きに不明点がある場合は、担当課の専用窓口までご連絡ください。</p>,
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
        <h2 className="text-base font-bold text-dads-gray-800">
          アプリケーション型（矢印キー操作・上配置）
        </h2>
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
        <h2 className="text-base font-bold text-dads-gray-800">無効項目を含むタブ</h2>
        <Tab mode="application" label="申請方法の選択" position="top" items={disabledTabItems} />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">サービス型（標準リンク切り替え）</h2>
        <Tab
          mode="service"
          label="手続きの流れ"
          headingLevel={3}
          position="top"
          items={serviceTabItems}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">
          ナビゲーション型（ページリンク一覧）
        </h2>
        <Tab
          mode="links"
          label="関連ページナビゲーション"
          currentValue="overview"
          items={linkTabItems}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">タブ配置：下</h2>
        <Tab mode="application" label="下配置の庁舎案内" position="bottom" items={floorItems} />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">タブ配置：左</h2>
        <Tab mode="application" label="左配置の庁舎案内" position="left" items={floorItems} />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">タブ配置：右</h2>
        <Tab mode="application" label="右配置の庁舎案内" position="right" items={floorItems} />
      </section>
    </div>
  );
}
