<script setup lang="ts">
import { shallowRef } from 'vue';
import DadsTab from '@dads-ui/vue/tab';

const procedureItems = [
  { value: 'overview', label: '概要' },
  { value: 'requirements', label: '必要なもの' },
  { value: 'fees', label: '手数料' },
];

const procedurePanels: Record<string, string> = {
  overview:
    'オンラインで住民票の写しを請求できます。マイナンバーカードとスマートフォンが必要です。',
  requirements:
    '有効な利用者証明用電子証明書が格納されたマイナンバーカードと、手数料の決済手段をご用意ください。',
  fees: '1通あたり300円です。郵送をご希望の場合は別途郵送料がかかります。',
};

const disabledTabItems = [
  { value: 'online', label: 'オンライン申請' },
  { value: 'counter', label: '窓口申請' },
  { value: 'postal', label: '郵送申請（準備中）', disabled: true },
];

const disabledTabPanels: Record<string, string> = {
  online: 'マイナポータルから24時間いつでも申請できます。',
  counter: '平日午前8時30分から午後5時15分まで本庁舎1階で受け付けています。',
};

const serviceTabItems = [
  { value: 'before', label: '申請前' },
  { value: 'after', label: '申請後' },
  { value: 'inquiry', label: '問い合わせ' },
];

const serviceTabPanels: Record<string, string> = {
  before: '必要書類と対象条件を確認のうえ、申請画面へ進んでください。',
  after: '発行された受付番号を控えて保管し、審査完了の通知をお待ちください。',
  inquiry: '手続きに不明点がある場合は、担当課の専用窓口までご連絡ください。',
};

const linkTabItems = [
  { value: 'overview', label: '制度の概要', href: '#tab-links-overview' },
  { value: 'eligibility', label: '対象となる方', href: '#tab-links-eligibility' },
  { value: 'forms', label: '申請書・様式', href: '#tab-links-forms' },
];

const floorItems = [
  { value: 'floor1', label: '1階' },
  { value: 'floor2', label: '2階' },
  { value: 'floor3', label: '3階' },
];

const floorPanels: Record<string, string> = {
  floor1: '総合案内、市民課（住民票・戸籍）、マイナンバーカード交付窓口があります。',
  floor2: '子育て支援課、国民健康保険課、税務証明窓口があります。',
  floor3: '都市計画課、防災危機管理課、多目的会議室があります。',
};

const activeTab = shallowRef<string | null>('overview');
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">
        アプリケーション型（矢印キー操作・上配置）
      </h2>
      <DadsTab
        v-model="activeTab"
        mode="application"
        label="手続き案内"
        position="top"
        :items="procedureItems"
      >
        <template #panel="{ value }">
          <p v-if="procedurePanels[value]">{{ procedurePanels[value] }}</p>
        </template>
      </DadsTab>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">無効項目を含むタブ</h2>
      <DadsTab mode="application" label="申請方法の選択" position="top" :items="disabledTabItems">
        <template #panel="{ value }">
          <p v-if="disabledTabPanels[value]">{{ disabledTabPanels[value] }}</p>
        </template>
      </DadsTab>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">サービス型（標準リンク切り替え）</h2>
      <DadsTab
        mode="service"
        label="手続きの流れ"
        :heading-level="3"
        position="top"
        :items="serviceTabItems"
      >
        <template #panel="{ value }">
          <p v-if="serviceTabPanels[value]">{{ serviceTabPanels[value] }}</p>
        </template>
      </DadsTab>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">ナビゲーション型（ページリンク一覧）</h2>
      <DadsTab
        mode="links"
        label="関連ページナビゲーション"
        current-value="overview"
        :items="linkTabItems"
      />
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">タブ配置：下</h2>
      <DadsTab mode="application" label="下配置の庁舎案内" position="bottom" :items="floorItems">
        <template #panel="{ value }">
          <p v-if="floorPanels[value]">{{ floorPanels[value] }}</p>
        </template>
      </DadsTab>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">タブ配置：左</h2>
      <DadsTab mode="application" label="左配置の庁舎案内" position="left" :items="floorItems">
        <template #panel="{ value }">
          <p v-if="floorPanels[value]">{{ floorPanels[value] }}</p>
        </template>
      </DadsTab>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">タブ配置：右</h2>
      <DadsTab mode="application" label="右配置の庁舎案内" position="right" :items="floorItems">
        <template #panel="{ value }">
          <p v-if="floorPanels[value]">{{ floorPanels[value] }}</p>
        </template>
      </DadsTab>
    </section>
  </div>
</template>
