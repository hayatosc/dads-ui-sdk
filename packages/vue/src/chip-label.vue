<script setup lang="ts">
import { computed, normalizeClass, type HTMLAttributes } from 'vue';
import { chipClasses, type ChipVariant, type colors } from '@dads-ui/styles/chip-label';

interface ChipLabelProps extends /* @vue-ignore */ HTMLAttributes {
  variant?: ChipVariant;
  color?: keyof typeof colors;
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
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
  <span v-bind="{ ...$attrs, 'data-style': variant, 'data-color': color }" :class="classes.root">
    <span v-if="$slots.icon" :class="classes.icon" aria-hidden="true"><slot name="icon" /></span>
    <span><slot /></span>
  </span>
</template>
