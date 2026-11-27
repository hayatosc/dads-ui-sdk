<script setup lang="ts">
import type { MobileMenuLink } from '@dads-ui/core/mobile-menu.model';
import { MenuListLink } from './menu-list.vue';

defineProps<{ item: MobileMenuLink }>();
const emit = defineEmits<{ navigate: [] }>();
</script>

<template>
  <li>
    <MenuListLink
      variant="box"
      :href="item.href"
      :aria-current="item.current ? 'page' : undefined"
      @click.left.exact="emit('navigate')"
    >
      {{ item.label }}
    </MenuListLink>
  </li>
</template>
