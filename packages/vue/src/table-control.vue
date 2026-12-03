<script lang="ts">
export { default as TableControlPageSize } from './table-control.page-size.vue';
export { default as TableControlPagination } from './table-control.pagination.vue';
export { default as TableControlSearch } from './table-control.search.vue';
</script>

<script setup lang="ts">
import { normalizeClass, type HTMLAttributes } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import { styles } from '@dads-ui/styles/table-control';

interface TableControlProps {
  class?: HTMLAttributes['class'];
}

const props = defineProps<TableControlProps>();
defineSlots<{
  default?: () => unknown;
  search?: () => unknown;
  actions?: () => unknown;
  pagination?: () => unknown;
  pageSize?: () => unknown;
}>();
</script>

<template>
  <div :class="cn(styles.root, normalizeClass(props.class))">
    <div v-if="$slots.search || $slots.actions" :class="styles.bar">
      <slot name="search" />
      <div v-if="$slots.actions" :class="styles.trailing"><slot name="actions" /></div>
    </div>
    <slot />
    <div v-if="$slots.pagination || $slots.pageSize" :class="styles.bar">
      <slot name="pagination" />
      <div v-if="$slots.pageSize" :class="styles.trailing"><slot name="pageSize" /></div>
    </div>
  </div>
</template>
