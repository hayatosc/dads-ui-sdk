<script setup lang="ts">
import type { AnchorHTMLAttributes } from 'vue';
import { NavigationMenuLink } from '@ui-sdk/vue/navigation-menu';
import { typedAttrs } from '../typed-attrs';

interface MegaMenuLinkProps {
  href: string;
  current?: boolean;
  closeOnSelect?: boolean | undefined;
}

withDefaults(defineProps<MegaMenuLinkProps>(), { closeOnSelect: undefined });
defineOptions({ inheritAttrs: false });
defineSlots<{ default: () => unknown }>();
const Attrs = typedAttrs<Omit<AnchorHTMLAttributes, keyof MegaMenuLinkProps>>();
</script>

<template>
  <li>
    <Attrs v-slot="native" v-bind="$attrs">
      <NavigationMenuLink
        v-bind="{ ...native, ...(closeOnSelect === undefined ? {} : { closeOnSelect }) }"
        :href="href"
        :current="current"
      >
        <slot />
      </NavigationMenuLink>
    </Attrs>
  </li>
</template>
