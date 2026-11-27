<script lang="ts">
export { default as CardContent } from './card.content.vue';
export { default as CardFooter } from './card.footer.vue';
export { default as CardImage } from './card.image.vue';
export { default as CardLink } from './card.link.vue';
export { default as CardTitle } from './card.title.vue';
</script>

<script setup lang="ts">
import { normalizeClass, type HTMLAttributes } from 'vue';
import { cn } from 'cn';
import { styles } from '@dads-ui/styles/card';

// Type native attrs for callers while leaving them as fallthrough attrs at runtime.
interface CardProps extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes['class'];
}

const props = defineProps<CardProps>();
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <article :class="cn(styles.root, normalizeClass(props.class))">
    <slot />
  </article>
</template>
