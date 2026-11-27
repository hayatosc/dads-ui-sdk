<script setup lang="ts">
import { normalizeClass, type AnchorHTMLAttributes } from 'vue';
import { cn } from 'cn';
import { styles } from '@dads-ui/styles/card';

interface CardLinkProps extends /* @vue-ignore */ AnchorHTMLAttributes {
  href: string;
  class?: AnchorHTMLAttributes['class'];
}

const props = defineProps<CardLinkProps>();
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <a :href="href" :class="cn(styles.link, normalizeClass(props.class))">
    <slot />
  </a>
</template>
