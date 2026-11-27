<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

interface DescriptionListItemProps extends /* @vue-ignore */ HTMLAttributes {}

defineProps<DescriptionListItemProps>();
defineSlots<{
  term: () => unknown;
  marker?: () => unknown;
  default?: () => unknown;
}>();
</script>

<template>
  <div>
    <dt>
      <span v-if="$slots.marker">
        <slot name="marker" />
      </span>
      <slot name="term" />
    </dt>
    <dd><slot /></dd>
  </div>
</template>
