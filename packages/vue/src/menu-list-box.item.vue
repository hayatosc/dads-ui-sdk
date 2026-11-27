<script setup lang="ts">
import { computed, type AnchorHTMLAttributes } from 'vue';
import { MenuItem, type MenuItemProps } from '@ui-sdk/vue/menu';
import { MenuListButton, MenuListLink } from './menu-list.vue';

interface MenuListBoxItemAttributes
  extends /* @vue-ignore */ Omit<AnchorHTMLAttributes, 'href' | 'aria-disabled' | 'onSelect'> {
  value: string;
  class?: AnchorHTMLAttributes['class'];
  // The SDK uses the listener's return value to keep async selections pending.
  onSelect?: MenuItemProps['onSelect'];
}

type MenuListBoxItemProps = MenuListBoxItemAttributes &
  (
    | { href: string; disabled?: never; ariaDisabled?: never }
    | { href?: never; disabled?: boolean; ariaDisabled?: AnchorHTMLAttributes['aria-disabled'] }
  );

defineOptions({ inheritAttrs: false });
const props = defineProps<MenuListBoxItemProps>();
defineSlots<{ default?: () => unknown }>();

const commandDisabled = computed(
  () =>
    props.href === undefined &&
    (props.disabled || props.ariaDisabled === true || props.ariaDisabled === 'true'),
);
</script>

<template>
  <li role="none">
    <MenuItem
      v-bind="onSelect ? { ...$attrs, onSelect } : $attrs"
      :value="value"
      :disabled="commandDisabled"
    >
      <template #render="{ props: item, state }">
        <MenuListLink
          v-if="href !== undefined"
          v-bind="item"
          :href="href"
          :class="props.class"
          :tabindex="state.highlighted ? 0 : -1"
          variant="box"
        >
          <slot />
        </MenuListLink>
        <MenuListButton
          v-else
          v-bind="item"
          :class="props.class"
          :tabindex="state.highlighted ? 0 : -1"
          variant="box"
        >
          <slot />
        </MenuListButton>
      </template>
    </MenuItem>
  </li>
</template>
