<script setup lang="ts">
import { normalizeClass, type HTMLAttributes } from 'vue';
import { cn } from 'cn';
import { styles } from '@dads-ui/styles/card';

interface CardContentProps extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes['class'];
}

const props = defineProps<CardContentProps>();
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <div :class="cn(styles.content, normalizeClass(props.class))">
    <slot />
  </div>
</template>
