<script setup lang="ts">
import { normalizeClass, type HTMLAttributes } from 'vue';
import { cn } from 'cn';
import { styles } from '@dads-ui/styles/image';

interface ImageCaptionProps extends /* @vue-ignore */ HTMLAttributes {
  captionStyle?: 'solid' | 'dashed' | 'none';
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<ImageCaptionProps>(), { captionStyle: 'dashed' });
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <figcaption
    v-bind="{ 'data-style': captionStyle, ...$attrs }"
    :class="cn(styles.caption, normalizeClass(props.class))"
  >
    <slot />
  </figcaption>
</template>
