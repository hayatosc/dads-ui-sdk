<script setup lang="ts">
import { computed, normalizeClass, type HTMLAttributes } from 'vue';
import { chipClasses, type ChipVariant, type colors } from '@dads-ui/styles/chip-label';
import { typedAttrs } from '../typed-attrs';

interface ChipLabelProps {
  variant?: ChipVariant;
  color?: keyof typeof colors;
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const Attrs = typedAttrs<Omit<HTMLAttributes, keyof ChipLabelProps>>();
const props = withDefaults(defineProps<ChipLabelProps>(), { variant: 'text', color: 'gray' });
defineSlots<{
  default: () => unknown;
  icon?: () => unknown;
}>();

const classes = computed(() =>
  chipClasses(props.variant, props.color, normalizeClass(props.class)),
);
</script>

<template>
  <Attrs v-slot="native" v-bind="$attrs">
    <span v-bind="{ ...native, 'data-style': variant, 'data-color': color }" :class="classes.root">
      <span v-if="$slots.icon" :class="classes.icon" aria-hidden="true"><slot name="icon" /></span>
      <span :class="classes.label"><slot /></span>
    </span>
  </Attrs>
</template>
