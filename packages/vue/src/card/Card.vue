<script setup lang="ts">
import { normalizeClass, type HTMLAttributes } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import { styles } from '@dads-ui/styles/card';

interface CardProps {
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
