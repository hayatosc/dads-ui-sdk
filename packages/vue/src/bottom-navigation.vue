<script setup lang="ts">
import { cn } from 'cn';
import { normalizeClass, type HTMLAttributes } from 'vue';
import { styles } from '@dads-ui/styles/bottom-navigation';

interface BottomNavigationItem {
  href: string;
  label: string;
}

/** @deprecated Legacy use only. Prefer top navigation or a mobile menu. Keep this bar in document flow. */
interface BottomNavigationProps extends /* @vue-ignore */ HTMLAttributes {
  label: string;
  /** Each destination must have a unique href. */
  items: readonly BottomNavigationItem[];
  currentHref: string;
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = defineProps<BottomNavigationProps>();
defineSlots<{
  /** Decorative icon only; do not place interactive elements in this slot. */
  icon?: (props: { item: Readonly<BottomNavigationItem> }) => unknown;
}>();
</script>

<template>
  <nav v-bind="$attrs" :aria-label="label" :class="cn(styles.root, normalizeClass(props.class))">
    <ul>
      <li v-for="item in items" :key="item.href">
        <a :href="item.href" :aria-current="item.href === currentHref ? 'page' : undefined">
          <span v-if="$slots.icon" aria-hidden="true"><slot name="icon" :item="item" /></span>
          {{ item.label }}
        </a>
      </li>
    </ul>
  </nav>
</template>
