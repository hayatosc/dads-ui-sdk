<script lang="ts">
export { default as MenuListButton } from './menu-list.button.vue';
export { default as MenuListDisclosure } from './menu-list.disclosure.vue';
export { default as MenuListLink } from './menu-list.link.vue';
</script>

<script setup lang="ts">
import { normalizeClass, type HTMLAttributes } from 'vue';
import { cn } from 'cn';
import { menuListStyles } from '@dads-ui/styles/menu-list';

interface MenuListProps extends /* @vue-ignore */ HTMLAttributes {
  indent?: number;
  class?: HTMLAttributes['class'];
  style?: HTMLAttributes['style'];
}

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
