<script setup lang="ts">
import { normalizeClass, type HTMLAttributes } from 'vue';
import { listClasses, listDefaults, type spacingClasses } from '@dads-ui/styles/list';

interface ListProps {
  spacing?: keyof typeof spacingClasses;
  // For fixed, copyable numbers, put the marker in the first span of each item (or its link).
  marker?: 'number' | undefined;
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<ListProps>(), listDefaults);
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <ul
    :data-spacing="spacing"
    :data-marker="marker"
    :role="marker === 'number' ? 'list' : undefined"
    v-bind="$attrs"
    :class="listClasses(spacing, marker === 'number', normalizeClass(props.class))"
  >
    <slot />
  </ul>
</template>
