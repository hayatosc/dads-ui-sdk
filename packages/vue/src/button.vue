<script setup lang="ts">
import { normalizeClass, type ButtonHTMLAttributes } from 'vue';
import { buttonClasses, type Appearance } from './button.classes';

interface ButtonProps extends /* @vue-ignore */ ButtonHTMLAttributes {
  variant?: NonNullable<Appearance['variant']>;
  size?: NonNullable<Appearance['size']>;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  ariaDisabled?: boolean | 'true' | 'false';
  class?: ButtonHTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<ButtonProps>(), {
  variant: 'solid-fill',
  size: 'md',
  type: 'button',
});
</script>

<template>
  <button
    v-bind="{ ...$attrs, type, 'data-type': variant, 'data-size': size }"
    :disabled="disabled || ariaDisabled === true || ariaDisabled === 'true'"
    :aria-disabled="ariaDisabled"
    :class="buttonClasses(variant, size, normalizeClass(props.class))"
  >
    <slot />
  </button>
</template>
