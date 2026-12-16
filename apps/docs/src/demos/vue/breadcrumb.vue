<script setup lang="ts">
import { Breadcrumb } from '@dads-ui/vue/breadcrumb';

const ancestors = [
  { href: '#home', label: 'ホーム' },
  { href: '#life', label: 'くらし・手続き' },
  { href: '#residence', label: '住民票・戸籍' },
];
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">基本</h2>
      <Breadcrumb :ancestors="ancestors" current="住民票の写しの請求" label="現在位置（基本）" />
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">現在位置ラベル表示</h2>
      <Breadcrumb :ancestors="ancestors" current="住民票の写しの請求" label="現在位置" show-label />
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">ホームアイコン付き</h2>
      <Breadcrumb
        :ancestors="ancestors"
        current="住民票の写しの請求"
        label="現在位置（ホームアイコン付き）"
      >
        <template #ancestor="{ ancestor }">
          <template v-if="ancestor.href === '#home'">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M4 21V9l8-6 8 6v12h-6v-7h-4v7H4Z" />
            </svg>
            {{ ' ' }}{{ ancestor.label }}
          </template>
          <template v-else>{{ ancestor.label }}</template>
        </template>
      </Breadcrumb>
    </section>
  </div>
</template>
