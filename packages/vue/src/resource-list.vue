<script lang="ts">
export { default as ResourceListItem } from './resource-list.item.vue';
</script>

<script setup lang="ts">
import { cn } from 'cn';
import { normalizeClass, type HTMLAttributes } from 'vue';
import { styles } from '@dads-ui/styles/resource-list';

interface ResourceListProps extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes['class'];
}

const props = defineProps<ResourceListProps>();
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <ul role="list" :class="cn(styles.items, normalizeClass(props.class))">
    <slot />
  </ul>
</template>
