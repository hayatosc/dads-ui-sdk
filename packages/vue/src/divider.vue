<script setup lang="ts">
import { computed, normalizeClass, type HTMLAttributes } from 'vue';
import { cn } from 'cn';
import { colors, lines, parts, widths } from '@dads-ui/styles/divider';

interface DividerProps extends /* @vue-ignore */ HTMLAttributes {
  decorative?: boolean;
  color?: keyof typeof colors;
  lineStyle?: keyof typeof lines;
  width?: keyof typeof widths;
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<DividerProps>(), {
  decorative: false,
  color: 'solid-gray-420',
  lineStyle: 'solid',
  width: 1,
});

const classes = computed(() =>
  cn(
    parts.root,
    colors[props.color],
    lines[props.lineStyle],
    widths[props.width],
    normalizeClass(props.class),
  ),
);
</script>

<template>
  <component
    :is="decorative ? 'div' : 'hr'"
    v-bind="{ ...$attrs, 'data-color': color, 'data-style': lineStyle, 'data-width': width }"
    :class="classes"
  />
</template>
