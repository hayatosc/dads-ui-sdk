<script setup lang="ts">
import { normalizeClass, type HTMLAttributes } from 'vue';
import { cn } from 'cn';
import { styles } from '@dads-ui/styles/card';

interface CardFooterProps extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes['class'];
}

const props = defineProps<CardFooterProps>();
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <footer :class="cn(styles.footer, normalizeClass(props.class))">
    <slot />
  </footer>
</template>
