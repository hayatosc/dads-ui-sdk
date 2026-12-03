<script setup lang="ts">
import { normalizeClass, type BlockquoteHTMLAttributes } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import { parts } from '@dads-ui/styles/blockquote';

interface BlockquoteProps {
  class?: BlockquoteHTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = defineProps<BlockquoteProps>();
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <blockquote
    v-bind="$attrs"
    :class="cn(parts.root, parts.blockquote, normalizeClass(props.class))"
  >
    <slot />
  </blockquote>
</template>
