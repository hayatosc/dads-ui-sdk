<script setup lang="ts">
import { normalizeClass, type AnchorHTMLAttributes } from 'vue';
import { cn } from 'cn';
import { menuListStyles } from '@dads-ui/styles/menu-list';
import type { MenuListSize, MenuListVariant } from './menu-list.types';

interface MenuListLinkProps extends /* @vue-ignore */ AnchorHTMLAttributes {
  variant?: MenuListVariant;
  size?: MenuListSize;
  href: string;
  ariaCurrent?: AnchorHTMLAttributes['aria-current'];
  class?: AnchorHTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<MenuListLinkProps>(), {
  variant: 'standard',
  size: 'regular',
});
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <a
    v-bind="{
      ...$attrs,
      'data-type': variant,
      'data-size': size,
      'data-current': ariaCurrent && ariaCurrent !== 'false' ? '' : undefined,
    }"
    :href="href"
    :aria-current="ariaCurrent"
    :class="cn(menuListStyles.item, normalizeClass(props.class))"
  >
    <slot />
  </a>
</template>
