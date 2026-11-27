<script setup lang="ts">
import type { ButtonHTMLAttributes } from 'vue';

interface CarouselPageButtonProps extends /* @vue-ignore */ ButtonHTMLAttributes {
  direction: 'previous' | 'next';
}

defineProps<CarouselPageButtonProps>();
</script>

<template>
  <button type="button" :aria-label="direction === 'previous' ? '前のスライド' : '次のスライド'">
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path
        :d="
          direction === 'previous'
            ? 'm5.27 8 5.33-5.33-.93-.94L3.4 8l6.27 6.27.93-.94L5.27 8Z'
            : 'm6 1.73-.93.94L10.4 8l-5.33 5.33.93.94L12.27 8 6 1.73Z'
        "
        fill="currentColor"
      />
    </svg>
  </button>
</template>
