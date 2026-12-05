<script setup lang="ts">
import { List as DadsList } from '@dads-ui/vue/list';
</script>

<template>
  <DadsList aria-label="講座の持ち物">
    <li>筆記用具</li>
    <li>
      受付に必要な書類
      <DadsList marker="number" aria-label="必要書類の内訳">
        <li><span>1. </span>参加申込書</li>
        <li><span>2. </span>本人確認書類</li>
      </DadsList>
    </li>
  </DadsList>
</template>
