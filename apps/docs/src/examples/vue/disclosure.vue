<script setup lang="ts">
import { Disclosure as DadsDisclosure } from '@dads-ui/vue/disclosure';
</script>

<template>
  <h2>講座の資料</h2>
  <p>当日配布する資料は、お持ち帰りいただけます。</p>
  <DadsDisclosure back-link-label="「資料の形式について」の先頭へ戻る">
    <template #summary>資料の形式について</template>
    <p>大きな文字で印刷した資料もご用意しています。</p>
  </DadsDisclosure>
</template>
