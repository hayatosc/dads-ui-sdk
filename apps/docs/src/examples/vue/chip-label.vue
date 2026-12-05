<script setup lang="ts">
import { ChipLabel } from '@dads-ui/vue/chip-label';
</script>

<template>
  <section aria-label="申請の状況" class="mt-10 grid gap-4">
    <h2>申請の状況</h2>
    <p>
      住所変更届
      <ChipLabel color="green" variant="filled-1">
        <template #icon>
          <svg viewBox="0 0 24 24" fill="none">
            <path d="m4 12 5 5L20 6" stroke="currentColor" stroke-width="2" />
          </svg>
        </template>
        受付済み
      </ChipLabel>
    </p>
    <p>氏名変更届 <ChipLabel>未提出</ChipLabel></p>
  </section>
</template>
