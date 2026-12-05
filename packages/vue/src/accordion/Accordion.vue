<script setup lang="ts">
import { normalizeClass, useId, useTemplateRef, type DetailsHTMLAttributes } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import { parts } from '@dads-ui/styles/accordion';
import { useDetailsState } from '../details-state';
import { typedAttrs } from '../typed-attrs';

interface AccordionProps {
  open?: boolean | undefined;
  headingAs?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  backLinkLabel?: string;
  class?: DetailsHTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const Attrs = typedAttrs<Omit<DetailsHTMLAttributes, keyof AccordionProps>>();
const props = withDefaults(defineProps<AccordionProps>(), { open: undefined, headingAs: 'h2' });
const emit = defineEmits<{ 'update:open': [open: boolean] }>();
defineSlots<{
  summary: () => unknown;
  default?: () => unknown;
}>();

const summaryId = useId();
const details = useTemplateRef<HTMLDetailsElement>('details');
const { open, syncOpen } = useDetailsState(
  details,
  () => props.open,
  (open) => emit('update:open', open),
);
</script>

<template>
  <Attrs v-slot="native" v-bind="$attrs">
    <details
      ref="details"
      @toggle="syncOpen"
      v-bind="native"
      :open="open"
      :class="cn(parts.root, normalizeClass(props.class))"
    >
      <summary :id="summaryId" :class="parts.summary">
        <component :is="headingAs" :class="parts.Heading">
          <span aria-hidden="true" :class="parts.icon">
            <svg :class="parts.iconSvg" width="24" height="24" viewBox="0 0 24 24">
              <path
                d="M3.3 7.3L12 16L20.7 7.3"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              />
            </svg>
          </span>
          <slot name="summary" />
        </component>
      </summary>
      <div :class="parts.content">
        <slot />
        <a v-if="backLinkLabel" :class="parts.backLink" :href="`#${summaryId}`">
          <svg
            :class="parts.backLinkIcon"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M6 7V14.5C6 16.8 8.2 19 10.5 19C12.8 19 15 16.8 15 14.5V6M10.709 9.7L15 5.414L19.291 9.7"
              stroke="currentColor"
              stroke-width="2"
            />
          </svg>
          {{ backLinkLabel }}
        </a>
      </div>
    </details>
  </Attrs>
</template>
