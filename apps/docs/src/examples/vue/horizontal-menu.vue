<script setup lang="ts">
import { HorizontalMenu } from '@dads-ui/vue/horizontal-menu';

const home = { label: '利用案内', href: '?component=horizontal-menu', iconSlot: 'home-icon' };
const forms = { label: '申請書の一覧', href: '?component=horizontal-menu&section=forms' };
const desks = { label: '相談窓口', href: '?component=horizontal-menu&section=desks' };
const items = [home, { id: 'services', label: '手続き', links: [forms, desks] }];

const section = new URLSearchParams(globalThis.location?.search).get('section');
const current = section === 'forms' ? forms : section === 'desks' ? desks : home;
</script>

<template>
  <section class="mt-10 grid gap-4" aria-labelledby="horizontal-menu-example-title">
    <HorizontalMenu label="サイト内メニュー" :items="items" :current-href="current.href">
      <template #home-icon>
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
        >
          <path d="M3 11 12 3l9 8M6 9v11h12V9M10 20v-6h4v6" />
        </svg>
      </template>
    </HorizontalMenu>
    <h2 id="horizontal-menu-example-title">{{ current.label }}</h2>
    <p v-if="current === forms">窓口で受け取れる申請書をご案内します。</p>
    <p v-else-if="current === desks">各種手続きについては総合窓口でご相談ください。</p>
    <p v-else>メニューから目的の手続きを選べます。</p>
  </section>
</template>
