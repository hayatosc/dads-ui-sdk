<script setup lang="ts">
import { normalizeClass, type HTMLAttributes } from 'vue';
import { cn } from 'cn';
import { styles } from '@dads-ui/styles/card';

interface CardTitleProps extends /* @vue-ignore */ HTMLAttributes {
  level?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<CardTitleProps>(), { level: 'h2' });
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <component :is="level" :class="cn(styles.title, normalizeClass(props.class))">
    <slot />
  </component>
</template>
