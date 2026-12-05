<script setup lang="ts">
import { computed, normalizeClass, type HTMLAttributes } from 'vue';
import { dividerClasses, dividerDefaults } from '@dads-ui/styles/divider';
import type { colors, lines, widths } from '@dads-ui/styles/divider';
import { typedAttrs } from '../typed-attrs';

interface DividerProps {
  decorative?: boolean;
  color?: keyof typeof colors;
  lineStyle?: keyof typeof lines;
  width?: keyof typeof widths;
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<DividerProps>(), dividerDefaults);

const Attrs = typedAttrs<Omit<HTMLAttributes, keyof DividerProps>>();

const classes = computed(() =>
  dividerClasses(props.color, props.lineStyle, props.width, normalizeClass(props.class)),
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
