<script setup lang="ts">
import { normalizeClass, watch, type HTMLAttributes } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import { Pagination, PaginationNext, PaginationPrevious } from '@ui-sdk/vue/pagination';
import { tablePaginationStatus } from '@dads-ui/core/table-control.model';
import { styles } from '@dads-ui/styles/table-control';

const props = withDefaults(
  defineProps<{
    pageCount: number;
    label?: string;
    class?: HTMLAttributes['class'];
  }>(),
  { label: '一覧のページ' },
);
// The model is one-based, even when there are no results to display.
const page = defineModel<number>('page', { required: true });

// The SDK clamps the rendered page without updating the owner, so move the owner's page too.
watch(
  [page, () => props.pageCount],
  ([current, pageCount]) => {
    if (pageCount > 0 && current > pageCount) page.value = pageCount;
  },
  { immediate: true },
);
</script>

<template>
  <Pagination
    v-slot="{ state }"
    v-model:page="page"
    :page-count="pageCount"
    :disabled="pageCount === 0"
    :aria-label="label"
    :class="cn(styles.pagination, normalizeClass(props.class))"
  >
    <PaginationPrevious aria-label="前のページ">
      <template #render="{ props: buttonProps, state: step }">
        <button v-bind="buttonProps" :disabled="step.disabled">
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m7.9 12 8-8-1.4-1.4L5.1 12l9.4 9.4 1.4-1.4z" fill="currentColor" />
          </svg>
        </button>
      </template>
    </PaginationPrevious>
    <span aria-live="polite" aria-atomic="true">
      {{ tablePaginationStatus(state.page, pageCount) }}
    </span>
    <PaginationNext aria-label="次のページ">
      <template #render="{ props: buttonProps, state: step }">
        <button v-bind="buttonProps" :disabled="step.disabled">
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 2.6 7.6 4l8 8-8 8L9 21.4l9.4-9.4z" fill="currentColor" />
          </svg>
        </button>
      </template>
    </PaginationNext>
  </Pagination>
</template>
