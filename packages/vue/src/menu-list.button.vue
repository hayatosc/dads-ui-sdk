<script setup lang="ts">
import { normalizeClass, useTemplateRef, type ButtonHTMLAttributes } from 'vue';
import { cn } from 'cn';
import { menuListStyles } from '@dads-ui/styles/menu-list';
import type { MenuListSize, MenuListVariant } from './menu-list.types';

interface MenuListButtonProps extends /* @vue-ignore */ Omit<ButtonHTMLAttributes, 'type'> {
  variant?: MenuListVariant;
  size?: MenuListSize;
  class?: ButtonHTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<MenuListButtonProps>(), {
  variant: 'standard',
  size: 'regular',
});
defineSlots<{ default?: () => unknown }>();

const button = useTemplateRef<HTMLButtonElement>('button');
defineExpose({ focus: () => button.value?.focus() });
</script>

<template>
  <button
    ref="button"
    v-bind="{ ...$attrs, type: 'button', 'data-type': variant, 'data-size': size }"
    :class="cn(menuListStyles.item, normalizeClass(props.class))"
  >
    <slot />
  </button>
</template>
