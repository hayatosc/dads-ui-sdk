<script setup lang="ts">
import { shallowRef, watch } from 'vue';
import { textareaCounterAnnouncement } from '@dads-ui/core/textarea.model';
import { parts, styles } from '@dads-ui/styles/textarea';

const props = defineProps<{ count: number; limit: number; composing: boolean }>();
const announcement = shallowRef<{ exceeded: boolean; text: string }>();
let announced = { count: props.count, limit: props.limit };

watch(
  () => [props.count, props.limit, props.composing] as const,
  ([count, limit, composing], _, onCleanup) => {
    if (composing || (count === announced.count && limit === announced.limit)) return;
    const { exceeded, text, delay } = textareaCounterAnnouncement(limit - count);
    const timer = window.setTimeout(() => {
      announced = { count, limit };
      announcement.value = { exceeded, text };
    }, delay);
    onCleanup(() => window.clearTimeout(timer));
  },
);
</script>

<template>
  <span :class="styles.counter" v-bind="{ 'data-exceeded': count > limit || undefined }">
    {{ count }} / {{ limit }}
    <span :class="parts.span" aria-live="polite">{{
      announcement?.exceeded === false ? announcement.text : ''
    }}</span>
    <span :class="parts.span" aria-live="assertive">{{
      count > limit && announcement?.exceeded === true ? announcement.text : ''
    }}</span>
  </span>
</template>
