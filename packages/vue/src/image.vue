<script lang="ts">
export { default as ImageArea } from './image.area.vue';
export { default as ImageAreaLink } from './image.area-link.vue';
export { default as ImageCaption } from './image.caption.vue';
</script>

<script setup lang="ts">
import { normalizeClass, type HTMLAttributes } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import { styles } from '@dads-ui/styles/image';

interface ImageProps {
  fullWidth?: boolean;
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = defineProps<ImageProps>();
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <figure
    :data-full-width="fullWidth ? '' : undefined"
    v-bind="$attrs"
    :class="cn(styles.root, normalizeClass(props.class))"
  >
    <slot />
  </figure>
</template>
