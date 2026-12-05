<script setup lang="ts">
import { normalizeClass, type AnchorHTMLAttributes } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import { NavigationMenuItem, NavigationMenuLink } from '@ui-sdk/vue/navigation-menu';
import { typedAttrs } from '../typed-attrs';
import { styles } from '@dads-ui/styles/mega-menu';

interface MegaMenuDirectLinkProps {
  href: string;
  current?: boolean;
  closeOnSelect?: boolean | undefined;
  class?: AnchorHTMLAttributes['class'];
}

const props = withDefaults(defineProps<MegaMenuDirectLinkProps>(), { closeOnSelect: undefined });
defineOptions({ inheritAttrs: false });
defineSlots<{ default: () => unknown }>();
const Attrs = typedAttrs<Omit<AnchorHTMLAttributes, keyof MegaMenuDirectLinkProps>>();
</script>

<template>
  <NavigationMenuItem>
    <Attrs v-slot="native" v-bind="$attrs">
      <NavigationMenuLink
        v-bind="{ ...native, ...(closeOnSelect === undefined ? {} : { closeOnSelect }) }"
        :href="href"
        :current="current"
        :class="cn(styles.item, normalizeClass(props.class))"
      >
        <slot />
      </NavigationMenuLink>
    </Attrs>
  </NavigationMenuItem>
</template>
