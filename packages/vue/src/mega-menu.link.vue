<script setup lang="ts">
import type { AnchorHTMLAttributes } from 'vue';
import { NavigationMenuLink } from '@ui-sdk/vue/navigation-menu';

interface MegaMenuLinkProps extends /* @vue-ignore */ AnchorHTMLAttributes {
  href: string;
  current?: boolean;
  closeOnSelect?: boolean | undefined;
}

withDefaults(defineProps<MegaMenuLinkProps>(), { closeOnSelect: undefined });
defineOptions({ inheritAttrs: false });
defineSlots<{ default: () => unknown }>();
</script>

<template>
  <li>
    <NavigationMenuLink
      v-bind="{ ...$attrs, ...(closeOnSelect === undefined ? {} : { closeOnSelect }) }"
      :href="href"
      :current="current"
    >
      <slot />
    </NavigationMenuLink>
  </li>
</template>
