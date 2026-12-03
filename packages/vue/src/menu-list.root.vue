<script setup lang="ts">
import { normalizeClass, type HTMLAttributes } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import { menuListStyles } from '@dads-ui/styles/menu-list';

interface MenuListProps {
  indent?: number;
  class?: HTMLAttributes['class'];
  style?: HTMLAttributes['style'];
}

defineOptions({ name: 'menu-list' });

const props = withDefaults(defineProps<MenuListProps>(), { indent: 0 });
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <ul
    role="list"
    :class="cn(menuListStyles.root, normalizeClass(props.class))"
    :style="[props.style, { '--menu-list-indentation': indent }]"
  >
    <slot />
  </ul>
</template>
