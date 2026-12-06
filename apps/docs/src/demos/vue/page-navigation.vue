<script setup lang="ts">
import { shallowRef } from 'vue';
import { PageNavigation } from '@dads-ui/vue/page-navigation';

const textPage = shallowRef(2);
const outlinePage = shallowRef(5);
const arrowPage = shallowRef(3);
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">テキスト</h2>
      <PageNavigation
        v-model:page="textPage"
        label="お知らせ一覧のページ移動"
        variant="text"
        :page-count="10"
      />
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">アウトライン</h2>
      <PageNavigation
        v-model:page="outlinePage"
        label="検索結果のページ移動"
        variant="outline"
        :page-count="24"
      />
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">矢印のみ</h2>
      <PageNavigation
        v-model:page="arrowPage"
        label="申請一覧のページ移動"
        variant="arrow"
        :page-count="12"
      />
    </section>
  </div>
</template>
