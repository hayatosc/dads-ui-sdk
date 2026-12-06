<script setup lang="ts">
import { cn } from '@dads-ui/styles/dads-cn';
import { normalizeClass, type HTMLAttributes, type VNode } from 'vue';
import { Pagination, PaginationNext, PaginationPrevious } from '@ui-sdk/vue/pagination';
import { formatPageNumber, pageNavigationLabels } from '@dads-ui/core/page-navigation.model';
import { styles } from '@dads-ui/styles/page-navigation';
import { typedAttrs } from '../typed-attrs';

interface PageNavigationProps {
  label: string;
  pageCount: number;
  getHref?: (page: number) => string;
  previousLabel?: string;
  nextLabel?: string;
  variant?: 'text' | 'outline' | 'arrow';
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<PageNavigationProps>(), {
  previousLabel: pageNavigationLabels.previous,
  nextLabel: pageNavigationLabels.next,
  variant: 'text',
});
// One-based page number. In link mode the destination URL controls the page.
const page = defineModel<number>('page', { required: true });
const Attrs = typedAttrs<Omit<HTMLAttributes, keyof PageNavigationProps | 'page'>>();
const segments = ['prev', 'counter', 'next'] as const;

const stepButtonSelector = 'button[data-control]';
let focusedStep: HTMLButtonElement | null = null;

// A prop change can remove a step independently of any activation.
function captureStepFocus({ el }: VNode) {
  const active = el instanceof HTMLElement ? el.ownerDocument.activeElement : null;
  focusedStep =
    active instanceof HTMLButtonElement &&
    active.parentElement === el &&
    active.matches(stepButtonSelector)
      ? active
      : null;
}

function restoreStepFocus({ el }: VNode) {
  const previous = focusedStep;
  focusedStep = null;
  if (!previous || previous.isConnected || !(el instanceof HTMLElement)) return;
  const { activeElement, body } = el.ownerDocument;
  if (activeElement === body) el.querySelector<HTMLButtonElement>(stepButtonSelector)?.focus();
}
</script>

<template>
  <Attrs v-slot="native" v-bind="$attrs">
    <Pagination
      v-if="pageCount >= 2 && Number.isFinite(pageCount)"
      v-model:page="page"
      :page-count="pageCount"
    >
      <template #render="{ props: rootProps, state }">
        <nav
          v-bind="{ ...rootProps, ...native }"
          :aria-label="label"
          :class="cn(styles.root, normalizeClass(props.class))"
          @vue:before-update="captureStepFocus"
          @vue:updated="restoreStepFocus"
        >
          <template v-for="part in segments" :key="part">
            <span
              v-if="part === 'counter'"
              :class="styles.counter"
              aria-live="polite"
              aria-atomic="true"
            >
              <span aria-current="page">{{ formatPageNumber(state.page) }}</span
              >{{ ' / ' + formatPageNumber(state.pageCount) }}
            </span>
            <component
              :is="getHref ? 'a' : part === 'prev' ? PaginationPrevious : PaginationNext"
              v-else-if="part === 'prev' ? state.page > 1 : state.page < state.pageCount"
              :href="getHref?.(state.page + (part === 'prev' ? -1 : 1))"
              :class="variant === 'arrow' ? styles.arrowButton : styles.button"
              :data-size="variant === 'text' ? 'md' : 'lg'"
              :data-type="variant"
              :data-control="part"
              :aria-label="part === 'prev' ? previousLabel : nextLabel"
            >
              <span v-if="part === 'next' && variant !== 'arrow'">{{ nextLabel }}</span>
              <svg
                :class="styles.buttonIcon"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="currentColor"
              >
                <path
                  :d="
                    part === 'prev'
                      ? 'm7.9 12 8-8-1.4-1.4L5.1 12l9.4 9.4 1.4-1.4z'
                      : 'M9 2.6 7.6 4l8 8-8 8L9 21.4l9.4-9.4z'
                  "
                />
              </svg>
              <span v-if="part === 'prev' && variant !== 'arrow'">{{ previousLabel }}</span>
            </component>
          </template>
        </nav>
      </template>
    </Pagination>
  </Attrs>
</template>
