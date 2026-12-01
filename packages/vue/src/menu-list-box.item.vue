<script setup lang="ts">
import { computed, type AnchorHTMLAttributes } from 'vue';
import { isAriaDisabled } from '@dads-ui/core/aria-disabled';
import { MenuItem, type MenuItemProps } from '@ui-sdk/vue/menu';
import { MenuListButton, MenuListLink } from './menu-list.vue';
import { typedAttrs } from './typed-attrs';

interface MenuListBoxItemAttributes {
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
const Attrs =
  typedAttrs<
    Omit<AnchorHTMLAttributes, keyof MenuListBoxItemProps | 'href' | 'aria-disabled' | 'onSelect'>
  >();

const commandDisabled = computed(
  () => props.href === undefined && (props.disabled || isAriaDisabled(props.ariaDisabled)),
);
</script>

<template>
  <li role="none">
    <Attrs v-slot="native" v-bind="$attrs">
      <MenuItem
        v-bind="onSelect ? { ...native, onSelect } : native"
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
    </Attrs>
  </li>
</template>
