<script setup lang="ts">
import { onMounted, onUnmounted, shallowRef } from 'vue';
import StepNavigation, { type NavigationStep } from '@dads-ui/vue/step-navigation';

const pages = [
  { id: 'documents', title: '書類の準備', description: '本人確認書類を用意してください。' },
  {
    id: 'office',
    title: '窓口の確認',
    description: '住民票のある市区町村の窓口を確認してください。',
  },
  { id: 'visit', title: '訪問の前に', description: '受付時間と予約の要否を確認してください。' },
] as const;

const id = new URLSearchParams(globalThis.location?.search).get('step') ?? 'office';
const index = Math.max(
  0,
  pages.findIndex((page) => page.id === id),
);
const current = pages[index] ?? pages[0];
const next = pages[index + 1];
const stepHref = (id: string) => `?component=step-navigation&step=${id}`;
const steps = pages.map<NavigationStep>(({ id, title }, i) => ({
  id,
  title,
  ...(i < index ? { state: 'completed', href: stepHref(id) } : {}),
}));

const narrowViewport = shallowRef(false);
let viewport: MediaQueryList | undefined;
function updateOrientation() {
  narrowViewport.value = viewport?.matches ?? false;
}
onMounted(() => {
  viewport = window.matchMedia('(width < 40rem)');
  updateOrientation();
  viewport.addEventListener('change', updateOrientation);
});
onUnmounted(() => viewport?.removeEventListener('change', updateOrientation));
</script>

<template>
  <div class="mt-10 grid gap-4">
    <StepNavigation
      label="来庁の準備"
      :current-id="current.id"
      :steps="steps"
      :orientation="narrowViewport ? 'vertical' : 'horizontal'"
    />
    <h2 class="text-2xl font-bold">{{ current.title }}</h2>
    <p>{{ current.description }}</p>
    <a v-if="next" :href="stepHref(next.id)" class="w-fit text-dads-key-900 underline"
      >次へ：{{ next.title }}</a
    >
  </div>
</template>
