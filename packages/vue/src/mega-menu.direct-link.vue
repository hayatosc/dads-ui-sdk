<script setup lang="ts">
import { normalizeClass, type AnchorHTMLAttributes } from 'vue';
import { cn } from 'cn';
import { NavigationMenuItem, NavigationMenuLink } from '@ui-sdk/vue/navigation-menu';
import { styles } from '@dads-ui/styles/mega-menu';

interface MegaMenuDirectLinkProps extends /* @vue-ignore */ AnchorHTMLAttributes {
  href: string;
  current?: boolean;
  closeOnSelect?: boolean | undefined;
  class?: AnchorHTMLAttributes['class'];
}

const props = withDefaults(defineProps<MegaMenuDirectLinkProps>(), { closeOnSelect: undefined });
defineOptions({ inheritAttrs: false });
defineSlots<{ default: () => unknown }>();
</script>

<template>
  <NavigationMenuItem>
    <NavigationMenuLink
      v-bind="{ ...$attrs, ...(closeOnSelect === undefined ? {} : { closeOnSelect }) }"
      :href="href"
      :current="current"
      :class="cn(styles.item, normalizeClass(props.class))"
    >
      <slot />
    </NavigationMenuLink>
  </NavigationMenuItem>
</template>
