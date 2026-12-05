<script setup lang="ts">
import { normalizeClass, type HTMLAttributes } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import { styles } from '@dads-ui/styles/image';

interface ImageCaptionProps {
  captionStyle?: 'solid' | 'dashed' | 'none';
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<ImageCaptionProps>(), { captionStyle: 'dashed' });
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <figcaption
    :data-style="captionStyle"
    v-bind="$attrs"
    :class="cn(styles.caption, normalizeClass(props.class))"
  >
    <slot />
  </figcaption>
</template>
