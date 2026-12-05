<script setup lang="ts">
import { PageNavigation } from '@dads-ui/vue/page-navigation';

const topics = ['必要書類について', '受付時間について', '会場について'];
const number = Number(new URLSearchParams(globalThis.location?.search).get('page'));
const page = Number.isInteger(number) && number >= 1 && number <= topics.length ? number : 1;

function getHref(page: number) {
  return `?component=page-navigation&page=${page}`;
}
</script>

<template>
  <section class="mt-10 grid gap-4">
    <h2 class="text-2xl font-bold">よくある質問：{{ topics[page - 1] }}</h2>
    <PageNavigation
      label="質問のページ"
      :page="page"
      :page-count="topics.length"
      :get-href="getHref"
      variant="outline"
    />
  </section>
</template>
