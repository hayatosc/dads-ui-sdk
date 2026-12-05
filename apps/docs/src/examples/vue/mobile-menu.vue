<script setup lang="ts">
import { computed, onMounted, onUnmounted, shallowRef, useId } from 'vue';
import { MobileMenu, type MobileMenuItem } from '@dads-ui/vue/mobile-menu';

const id = useId();
const certificates = {
  id: `${id}-certificates`,
  label: '証明書の発行',
  text: '本人確認書類を持参してください。',
};
const moving = {
  id: `${id}-moving`,
  label: '引越しの届出',
  text: '受付は本館1階の住民窓口です。',
};
const access = { id: `${id}-access`, label: '交通アクセス', text: '中央駅から徒歩5分です。' };
const destinations = [certificates, moving, access];
const hash = shallowRef('');

function updateHash() {
  hash.value = window.location.hash;
}

onMounted(() => {
  updateHash();
  window.addEventListener('hashchange', updateHash);
});
onUnmounted(() => window.removeEventListener('hashchange', updateHash));

function link({ id, label }: (typeof destinations)[number]) {
  const href = `#${id}`;
  return { id, label, href, current: hash.value === href };
}

const items = computed<readonly MobileMenuItem[]>(() => [
  { id: 'services', label: '窓口サービス', links: [link(certificates), link(moving)] },
  link(access),
]);
</script>

<template>
  <div class="space-y-6">
    <section>
      <h2 class="mb-2 font-bold">階層を移動する例</h2>
      <MobileMenu label="手続きメニュー" :items="items" />
    </section>
    <section>
      <h2 class="mb-2 font-bold">項目を展開する例</h2>
      <MobileMenu label="案内メニュー" :items="items" mode="inline" placement="left" />
    </section>
    <section
      v-for="destination in destinations"
      :id="destination.id"
      :key="destination.id"
      tabindex="-1"
    >
      <h2 class="font-bold">{{ destination.label }}</h2>
      <p>{{ destination.text }}</p>
    </section>
  </div>
</template>
