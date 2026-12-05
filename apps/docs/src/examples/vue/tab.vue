<script setup lang="ts">
import { ref } from 'vue';
import { Tab as DadsTab } from '@dads-ui/vue/tab';

const service = [
  { value: 'before', label: '申請前' },
  { value: 'after', label: '申請後' },
];
const servicePanels: Record<string, string> = {
  before: '申請内容を確認します。',
  after: '受付番号を保管してください。',
};
const facilities = [
  { value: 'hours', label: '開館時間' },
  { value: 'access', label: '交通案内' },
  { value: 'events', label: '催し（準備中）', disabled: true },
];
const facilityPanels: Record<string, string> = {
  hours: '火曜日から日曜日の午前九時に開館します。',
  access: '中央駅の東口から徒歩五分です。',
};
const facility = ref<string | null>('hours');
const floors = [
  { value: 'floor1', label: '一階' },
  { value: 'floor2', label: '二階' },
];
const floorPanels: Record<string, string> = {
  floor1: '受付と閲覧席があります。',
  floor2: '静かな学習室があります。',
};
const pages = [
  {
    value: 'overview',
    label: '申請の概要',
    href: '?component=tab&section=overview',
    description: '申請できる手続きを案内します。',
  },
  {
    value: 'documents',
    label: '必要書類',
    href: '?component=tab&section=documents',
    description: '本人確認書類を用意してください。',
  },
] as const;
const section = new URLSearchParams(location.search).get('section');
const currentPage = pages.find((page) => page.value === section) ?? pages[0];
</script>

<template>
  <DadsTab label="手続きの流れ" :items="service">
    <template #panel="{ value }"><p>{{ servicePanels[value] }}</p></template>
  </DadsTab>

  <h2>施設情報</h2>
  <DadsTab v-model="facility" mode="application" label="施設情報" :items="facilities">
    <template #panel="{ value }"
      ><p v-if="facilityPanels[value]">{{ facilityPanels[value] }}</p></template
    >
  </DadsTab>

  <h2>館内案内</h2>
  <DadsTab mode="application" label="館内案内" :items="floors" position="left" activation="manual">
    <template #panel="{ value }"><p>{{ floorPanels[value] }}</p></template>
  </DadsTab>

  <h2>案内ページ</h2>
  <DadsTab mode="links" label="案内ページ" :current-value="currentPage.value" :items="pages" />
  <h3>{{ currentPage.label }}</h3>
  <p>{{ currentPage.description }}</p>
</template>
