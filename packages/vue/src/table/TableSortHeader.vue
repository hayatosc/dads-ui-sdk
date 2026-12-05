<script lang="ts">
export type TableSortDirection = 'ascending' | 'descending';
</script>

<script setup lang="ts">
import { cn } from '@dads-ui/styles/dads-cn';
import { normalizeClass, type ThHTMLAttributes } from 'vue';
import { sortIcons, styles } from '@dads-ui/styles/table';
import { typedAttrs } from '../typed-attrs';

interface TableSortHeaderProps {
  label: string;
  direction?: TableSortDirection | undefined;
  class?: ThHTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = defineProps<TableSortHeaderProps>();
const emit = defineEmits<{ sort: [] }>();
defineSlots<{ actions?: () => unknown }>();
const Attrs =
  typedAttrs<Omit<ThHTMLAttributes, keyof TableSortHeaderProps | 'scope' | 'aria-sort'>>();
</script>

<template>
  <Attrs v-slot="native" v-bind="$attrs">
    <th
      v-bind="native"
      data-sort-header
      scope="col"
      :aria-sort="direction"
      :class="cn(styles.sortHeader, normalizeClass(props.class))"
    >
      <div :class="styles.sortInner">
        <div :class="styles.sortLabel">
          <button type="button" :class="styles.sortButton" @click="emit('sort')">
            {{ label }}
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="currentColor"
              :class="styles.sortIcon"
            >
              <path :d="sortIcons[direction ?? 'none']" />
            </svg>
          </button>
        </div>
        <div v-if="$slots.actions" :class="styles.headerAction"><slot name="actions" /></div>
      </div>
    </th>
  </Attrs>
</template>
