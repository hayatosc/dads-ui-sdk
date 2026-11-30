<script lang="ts">
export { default as TableSortHeader } from './table.sort-header.vue';
export type { TableSortDirection } from './table.sort-header.vue';
</script>

<script setup lang="ts">
import { normalizeClass, useId, type TableHTMLAttributes } from 'vue';
import { styles, tableClasses } from '@dads-ui/styles/table';
import TableScroll from './table.scroll.vue';

interface TableOptions {
  size?: 'normal' | 'dense';
  striped?: boolean;
  highlightRows?: boolean;
  selectable?: boolean;
  cellBorder?: 'all' | 'bottom';
  class?: TableHTMLAttributes['class'];
}

type TableProps = TableOptions &
  ({ scrollable: true; caption: string } | { scrollable?: false; caption?: string });

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<TableProps>(), { size: 'normal' });
defineSlots<{
  default?: () => unknown;
  caption?: () => unknown;
}>();

const captionId = useId();
</script>

<template>
  <component
    :is="caption != null || $slots.caption ? 'figure' : 'div'"
    :class="styles.root"
    :data-size="size"
    :data-row-stripe="striped ? '' : undefined"
    :data-row-hover-highlight="highlightRows ? '' : undefined"
  >
    <figcaption v-if="caption != null || $slots.caption" :id="captionId" :class="styles.caption">
      <slot name="caption">{{ caption }}</slot>
    </figcaption>
    <TableScroll :scrollable="scrollable === true" :caption-id="captionId">
      <table
        :aria-labelledby="caption != null || $slots.caption ? captionId : undefined"
        :data-cell-border="cellBorder === 'all' ? '' : cellBorder"
        :data-selectable="selectable ? '' : undefined"
        v-bind="$attrs"
        :class="tableClasses(size === 'dense', striped, highlightRows, normalizeClass(props.class))"
      >
        <slot />
      </table>
    </TableScroll>
  </component>
</template>
