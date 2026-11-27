<script setup lang="ts">
import { normalizeClass, type HTMLAttributes } from 'vue';
import { listClasses, type spacingClasses } from '@dads-ui/styles/list';

interface ListProps extends /* @vue-ignore */ HTMLAttributes {
  spacing?: keyof typeof spacingClasses;
  // For fixed, copyable numbers, put the marker in the first span of each item (or its link).
  marker?: 'number' | undefined;
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<ListProps>(), { spacing: 4 });
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <ul
    v-bind="{
      'data-spacing': spacing,
      'data-marker': marker,
      role: marker === 'number' ? 'list' : undefined,
      ...$attrs,
    }"
    :class="listClasses(spacing, marker === 'number', normalizeClass(props.class))"
  >
    <slot />
  </ul>
</template>
