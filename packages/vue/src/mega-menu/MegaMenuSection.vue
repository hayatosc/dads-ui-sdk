<script setup lang="ts">
import { normalizeClass, type HTMLAttributes } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import {
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuTrigger,
} from '@ui-sdk/vue/navigation-menu';
import { styles } from '@dads-ui/styles/mega-menu';

interface MegaMenuSectionProps {
  label: string;
  overviewHref: string;
  overviewLabel: string;
  class?: HTMLAttributes['class'];
}

const props = defineProps<MegaMenuSectionProps>();
defineOptions({ inheritAttrs: false });
defineSlots<{
  description?: () => unknown;
  /** Include each child destination as a MegaMenuLink. */
  default: () => unknown;
}>();
</script>

<template>
  <NavigationMenuItem>
    <NavigationMenuTrigger :class="styles.item">
      <span :class="styles.label">{{ label }}</span>
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 17 3 8l1-1 8 8 8-8 1 1Z" fill="currentColor" />
      </svg>
    </NavigationMenuTrigger>
    <NavigationMenuContent v-bind="$attrs" :class="cn(styles.content, normalizeClass(props.class))">
      <div :class="styles.summary">
        <strong>{{ label }}</strong>
        <slot name="description" />
        <NavigationMenuLink :href="overviewHref">{{ overviewLabel }}</NavigationMenuLink>
      </div>
      <ul :class="styles.destinations">
        <slot />
      </ul>
    </NavigationMenuContent>
  </NavigationMenuItem>
</template>
