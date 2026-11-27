<script setup lang="ts">
import { normalizeClass, type BlockquoteHTMLAttributes } from 'vue';
import { cn } from 'cn';
import { parts } from '@dads-ui/styles/blockquote';

interface BlockquoteProps extends /* @vue-ignore */ BlockquoteHTMLAttributes {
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
