<script setup lang="ts">
import { shallowRef } from 'vue';
import { Tab as DadsTab } from '@dads-ui/vue/tab';

const procedureItems = [
  { value: 'overview', label: '概要' },
  { value: 'requirements', label: '必要なもの' },
  { value: 'fees', label: '手数料' },
  { value: 'postal', label: '郵送申請（準備中）', disabled: true },
];

const procedurePanels: Record<string, string> = {
  overview:
    'オンラインで住民票の写しを請求できます。マイナンバーカードとスマートフォンが必要です。',
  requirements:
    '有効な利用者証明用電子証明書が格納されたマイナンバーカードと、手数料の決済手段をご用意ください。',
  fees: '1通あたり300円です。郵送をご希望の場合は別途郵送料がかかります。',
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
      <h2 class="text-base font-bold text-solid-gray-800">基本</h2>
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
      <h2 class="text-base font-bold text-solid-gray-800">リンクリスト</h2>
      <DadsTab
        mode="links"
        label="関連ページナビゲーション"
        current-value="overview"
        :items="linkTabItems"
      />
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">左配置</h2>
      <DadsTab mode="application" label="庁舎案内" position="left" :items="floorItems">
        <template #panel="{ value }">
          <p v-if="floorPanels[value]">{{ floorPanels[value] }}</p>
        </template>
      </DadsTab>
    </section>
  </div>
</template>
