<script setup lang="ts">
import { normalizeClass, useTemplateRef, type ButtonHTMLAttributes } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import { menuListStyles } from '@dads-ui/styles/menu-list';
import type { MenuListSize, MenuListVariant } from './menu-list.types';
import { typedAttrs } from '../typed-attrs';

interface MenuListButtonProps {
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
const Attrs = typedAttrs<Omit<ButtonHTMLAttributes, keyof MenuListButtonProps | 'type'>>();

const button = useTemplateRef<HTMLButtonElement>('button');
defineExpose({ focus: () => button.value?.focus() });
</script>

<template>
  <Attrs v-slot="native" v-bind="$attrs">
    <button
      ref="button"
      v-bind="{ ...native, type: 'button', 'data-type': variant, 'data-size': size }"
      :class="cn(menuListStyles.item, normalizeClass(props.class))"
    >
      <slot />
    </button>
  </Attrs>
</template>
