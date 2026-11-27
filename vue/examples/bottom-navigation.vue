<script setup lang="ts">
import BottomNavigation from '@dads-ui/vue/bottom-navigation';

const news = {
  label: 'お知らせ',
  href: '?component=bottom-navigation',
  description: '窓口からのお知らせを掲載します。',
};
const hours = {
  label: '受付時間',
  href: '?component=bottom-navigation&section=hours',
  description: '平日午前9時から午後5時まで受け付けています。',
};
const pages = [news, hours];
const current =
  new URLSearchParams(globalThis.location?.search).get('section') === 'hours' ? hours : news;
</script>

<template>
  <div class="mt-10 space-y-4">
    <p>
      この非推奨のナビゲーションは既存画面の保守用です。新規の画面では上部のナビゲーションを、モバイルではモバイルメニューを使用してください。
    </p>
    <h2 class="text-2xl font-bold">{{ current.label }}</h2>
    <p>{{ current.description }}</p>
    <BottomNavigation label="既存サイトのメニュー" :items="pages" :current-href="current.href" />
  </div>
</template>
