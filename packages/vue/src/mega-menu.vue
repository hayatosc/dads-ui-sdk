<script lang="ts">
export { default as MegaMenuDirectLink } from './mega-menu.direct-link.vue';
export { default as MegaMenuLink } from './mega-menu.link.vue';
export { default as MegaMenuSection } from './mega-menu.section.vue';
</script>

<script setup lang="ts">
import { normalizeClass, useId, type HTMLAttributes } from 'vue';
import { cn } from 'cn';
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuViewport,
} from '@ui-sdk/vue/navigation-menu';
import { styles } from '@dads-ui/styles/mega-menu';

interface MegaMenuProps extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes['class'];
}

const props = defineProps<MegaMenuProps>();
defineOptions({ inheritAttrs: false });
defineSlots<{ default: () => unknown }>();

const listId = useId();
const listAnchor = `[id=${JSON.stringify(listId)}]`;
</script>

<template>
  <NavigationMenu
    v-bind="{ 'aria-label': 'メインメニュー', ...$attrs }"
    :class="cn(styles.root, normalizeClass(props.class))"
    :open-on-hover="false"
  >
    <NavigationMenuList :id="listId" :class="styles.list"><slot /></NavigationMenuList>
    <NavigationMenuViewport :anchor="listAnchor" align="start" :class="styles.viewport" />
  </NavigationMenu>
</template>
