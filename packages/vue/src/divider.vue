<script setup lang="ts">
import { computed, normalizeClass, type HTMLAttributes } from 'vue';
import { cn } from 'cn';
import { colors, lines, parts, widths } from '@dads-ui/styles/divider';
import { typedAttrs } from './typed-attrs';

interface DividerProps {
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

const Attrs = typedAttrs<Omit<HTMLAttributes, keyof DividerProps>>();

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
  <Attrs v-slot="native" v-bind="$attrs">
    <component
      :is="decorative ? 'div' : 'hr'"
      v-bind="native"
      :data-color="color"
      :data-style="lineStyle"
      :data-width="width"
      :class="classes"
    />
  </Attrs>
</template>
