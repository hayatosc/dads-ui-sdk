<script lang="ts">
export interface HorizontalMenuLink {
  href: string;
  label: string;
  iconSlot?: string;
}

export interface HorizontalMenuGroup {
  id: string;
  label: string;
  iconSlot?: string;
  links: readonly HorizontalMenuLink[];
}
</script>

<script setup lang="ts">
import { normalizeClass, type HTMLAttributes } from 'vue';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@ui-sdk/vue/navigation-menu';
import { styles } from '@dads-ui/styles/horizontal-menu';

// Type native attrs for callers but leave them as fallthrough attrs at runtime.
interface HorizontalMenuProps extends /* @vue-ignore */ HTMLAttributes {
  label: string;
  items: readonly (HorizontalMenuLink | HorizontalMenuGroup)[];
  currentHref?: string;
  class?: HTMLAttributes['class'];
}

const props = defineProps<HorizontalMenuProps>();
defineSlots<{ [name: string]: () => unknown }>();
</script>

<template>
  <NavigationMenu :aria-label="label" :open-on-hover="false" :class="normalizeClass(props.class)">
    <NavigationMenuList :class="styles.root">
      <template
        v-for="item in items"
        :key="'links' in item ? `group:${item.id}` : `link:${item.href}`"
      >
        <NavigationMenuItem v-if="'links' in item" :value="item.id" :class="styles.item">
          <NavigationMenuTrigger
            :class="styles.itemInner"
            :aria-current="
              item.links.some((link) => link.href === currentHref) ? 'location' : undefined
            "
          >
            <span
              v-if="item.iconSlot && $slots[item.iconSlot]"
              aria-hidden="true"
              :class="styles.frontIcon"
            >
              <slot :name="item.iconSlot" />
            </span>
            {{ item.label }}
            <svg
              aria-hidden="true"
              :class="styles.chevron"
              width="16"
              height="16"
              viewBox="0 0 24 24"
            >
              <path d="M12 17L3 8L4 7L12 15L20 7L21 8L12 17Z" fill="currentColor" />
            </svg>
          </NavigationMenuTrigger>
          <NavigationMenuContent align="start" :class="styles.panel">
            <ul role="list">
              <li v-for="link in item.links" :key="link.href">
                <NavigationMenuLink
                  :class="styles.sublink"
                  :href="link.href"
                  :current="link.href === currentHref"
                >
                  <span
                    v-if="link.iconSlot && $slots[link.iconSlot]"
                    aria-hidden="true"
                    :class="styles.frontIcon"
                  >
                    <slot :name="link.iconSlot" />
                  </span>
                  {{ link.label }}
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem v-else :class="styles.item">
          <NavigationMenuLink
            :class="styles.itemInner"
            :href="item.href"
            :current="item.href === currentHref"
          >
            <span
              v-if="item.iconSlot && $slots[item.iconSlot]"
              aria-hidden="true"
              :class="styles.frontIcon"
            >
              <slot :name="item.iconSlot" />
            </span>
            {{ item.label }}
          </NavigationMenuLink>
        </NavigationMenuItem>
      </template>
    </NavigationMenuList>
  </NavigationMenu>
</template>
