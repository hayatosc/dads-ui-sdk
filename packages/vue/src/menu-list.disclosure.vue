<script setup lang="ts">
import { computed, useId, useModel, useTemplateRef, watch, type LiHTMLAttributes } from 'vue';
import { menuListStyles } from '@dads-ui/styles/menu-list';
import MenuList from './menu-list.root.vue';
import MenuListButton from './menu-list.button.vue';
import type { MenuListSize, MenuListVariant } from './menu-list.types';

interface MenuListDisclosureProps {
  variant?: MenuListVariant;
  size?: MenuListSize;
  label?: string;
  ariaLabel?: LiHTMLAttributes['aria-label'];
  ariaLabelledby?: LiHTMLAttributes['aria-labelledby'];
  expanded?: boolean | undefined;
  defaultExpanded?: boolean;
  indent?: number;
  class?: LiHTMLAttributes['class'];
}

const props = withDefaults(defineProps<MenuListDisclosureProps>(), {
  variant: 'standard',
  size: 'regular',
  // Keep an omitted model distinct from an explicitly bound false.
  expanded: undefined,
  defaultExpanded: false,
  indent: 1,
});
defineEmits<{ 'update:expanded': [value: boolean] }>();
defineSlots<{ default?: () => unknown; label?: () => unknown }>();

const initialExpanded = props.defaultExpanded;
const expanded = useModel(props, 'expanded');
const isExpanded = computed(() => expanded.value ?? initialExpanded);
const listId = useId();
const item = useTemplateRef<HTMLLIElement>('item');
const trigger = useTemplateRef('trigger');

watch(isExpanded, (open) => {
  const row = item.value;
  if (!open && row?.contains(row.ownerDocument.activeElement)) trigger.value?.focus();
});
</script>

<template>
  <li ref="item">
    <MenuListButton
      ref="trigger"
      :class="props.class"
      :variant="variant"
      :size="size"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      :aria-controls="listId"
      :aria-expanded="isExpanded"
      v-bind="{ 'data-expanded': isExpanded ? '' : undefined }"
      @click="expanded = !isExpanded"
    >
      <span :class="menuListStyles.label">
        <slot name="label">{{ label }}</slot>
      </span>
      <svg
        :class="menuListStyles.endIcon"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12.5 17.1 3.5 8l1-1 8 8 8-8 1 1-9 9.1Z" />
      </svg>
    </MenuListButton>
    <MenuList :id="listId" :hidden="!isExpanded" :indent="indent">
      <slot />
    </MenuList>
  </li>
</template>
