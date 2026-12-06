<script setup lang="ts">
import { ChipLabel } from '@dads-ui/vue/chip-label';

const chipVariants = [
  { value: 'text', label: 'テキスト' },
  { value: 'outlined', label: 'アウトライン' },
  { value: 'filled-1', label: '塗りつぶし・枠線付き' },
  { value: 'filled-2', label: '塗りつぶし・濃色' },
] as const;

const chipColors = [
  { value: 'gray', label: 'グレー' },
  { value: 'blue', label: 'ブルー' },
  { value: 'light-blue', label: 'ライトブルー' },
  { value: 'cyan', label: 'シアン' },
  { value: 'green', label: 'グリーン' },
  { value: 'lime', label: 'ライム' },
  { value: 'yellow', label: 'イエロー' },
  { value: 'orange', label: 'オレンジ' },
  { value: 'red', label: 'レッド' },
  { value: 'magenta', label: 'マゼンタ' },
  { value: 'purple', label: 'パープル' },
] as const;
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">バリアント</h2>
      <div class="flex flex-wrap items-center gap-3">
        <ChipLabel
          v-for="variant in chipVariants"
          :key="variant.value"
          :variant="variant.value"
          color="blue"
        >
          {{ variant.label }}
        </ChipLabel>
      </div>
      <div class="flex flex-wrap items-center gap-3">
        <ChipLabel
          v-for="variant in chipVariants"
          :key="`${variant.value}-icon`"
          :variant="variant.value"
          color="blue"
        >
          <template #icon>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path
                d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2Zm-1.2 14.5-4.3-4.3 1.4-1.4 2.9 2.9 6.1-6.1 1.4 1.4-7.5 7.5Z"
              />
            </svg>
          </template>
          {{ variant.label }}
        </ChipLabel>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">カラー</h2>
      <div class="flex flex-wrap items-center gap-3">
        <ChipLabel
          v-for="color in chipColors"
          :key="color.value"
          variant="outlined"
          :color="color.value"
        >
          {{ color.label }}
        </ChipLabel>
      </div>
    </section>
  </div>
</template>
