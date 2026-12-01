<script lang="ts">
export { default as ButtonLink } from './button.link.vue';
</script>

<script setup lang="ts">
import { isAriaDisabled } from '@dads-ui/core/aria-disabled';
import { computed, normalizeClass, type ButtonHTMLAttributes } from 'vue';
import { buttonClasses, type Appearance } from './button.classes';
import { typedAttrs } from './typed-attrs';

interface ButtonProps {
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

const Attrs = typedAttrs<Omit<ButtonHTMLAttributes, keyof ButtonProps>>();
const inert = computed(() => isAriaDisabled(props.ariaDisabled));
// DADS keeps an aria-disabled button in the tab order, so cancel its activation instead.
function preventActivation(event: MouseEvent) {
  event.preventDefault();
  event.stopImmediatePropagation();
}
</script>

<template>
  <Attrs v-slot="native" v-bind="$attrs">
    <button
      v-bind="{
        ...native,
        type,
        'data-type': variant,
        'data-size': size,
        ...(inert && { onClickCapture: preventActivation }),
      }"
      :disabled="disabled"
      :aria-disabled="ariaDisabled"
      :class="buttonClasses(variant, size, normalizeClass(props.class))"
    >
      <slot />
    </button>
  </Attrs>
</template>
