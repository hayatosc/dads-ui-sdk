<script lang="ts">
export { default as MenuListBoxItem } from './menu-list-box.item.vue';
</script>

<script setup lang="ts">
import { normalizeClass, type HTMLAttributes } from 'vue';
import { cn } from 'cn';
import { Menu, MenuContent, MenuTrigger } from '@ui-sdk/vue/menu';
import { styles } from '@dads-ui/styles/menu-list-box';
import MenuList from './menu-list.vue';

interface MenuListBoxProps extends /* @vue-ignore */ HTMLAttributes {
  label: string;
  size?: 'sm' | 'md';
  appearance?: 'text' | 'outlined' | 'filled';
  fontWeight?: 'normal' | 'bold';
  align?: 'start' | 'end';
  disabled?: boolean;
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<MenuListBoxProps>(), {
  size: 'md',
  appearance: 'text',
  fontWeight: 'normal',
  align: 'start',
});
defineSlots<{ default?: () => unknown; icon?: () => unknown }>();

function openOnClick(event: PointerEvent) {
  // Use the SDK's click-to-first-item path, not its press-and-drag menu on pointerdown.
  if (event.button === 0 && event.pointerType !== 'touch') event.preventDefault();
}
</script>

<template>
  <div :class="cn(styles.root, normalizeClass(props.class))">
    <Menu :modal="false">
      <MenuTrigger
        :disabled="disabled"
        :class="styles.opener"
        :data-size="size"
        :data-style="appearance"
        :data-text-weight="fontWeight"
        @pointerdown="openOnClick"
      >
        <span v-if="$slots.icon" aria-hidden="true" :class="styles.openerIcon"
          ><slot name="icon"
        /></span>
        {{ label }}
        <svg aria-hidden="true" :class="styles.openerArrow" viewBox="0 0 24 24" fill="currentColor">
          <path d="m20.5 6.6-8 8-8-8L3.1 8l9.4 9.4L21.9 8l-1.4-1.4Z" />
        </svg>
      </MenuTrigger>
      <MenuContent :align="align" :side-offset="0" :class="styles.popup">
        <MenuList role="none"><slot /></MenuList>
      </MenuContent>
    </Menu>
  </div>
</template>
