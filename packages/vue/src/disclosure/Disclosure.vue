<script setup lang="ts">
import { normalizeClass, useId, useTemplateRef, type DetailsHTMLAttributes } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import { parts, styles } from '@dads-ui/styles/disclosure';
import { useDetailsState } from '../details-state';
import { typedAttrs } from '../typed-attrs';

interface DisclosureProps {
  open?: boolean | undefined;
  defaultOpen?: boolean;
  backLinkLabel?: string;
  class?: DetailsHTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const Attrs = typedAttrs<Omit<DetailsHTMLAttributes, keyof DisclosureProps>>();
const props = withDefaults(defineProps<DisclosureProps>(), { open: undefined });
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
  props.defaultOpen,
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
      <summary :id="summaryId" :class="styles.summary">
        <svg :class="styles.icon" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="currentColor" />
          <circle :class="styles.iconCircle" cx="12" cy="12" r="8" fill="currentColor" />
          <path :class="styles.iconTriangle" d="M17 10H7L12 15L17 10Z" fill="Canvas" />
        </svg>
        <slot name="summary" />
      </summary>
      <div :class="styles.content">
        <slot />
        <a v-if="backLinkLabel" :class="styles.backLink" :href="`#${summaryId}`">
          <svg
            :class="styles.backLinkIcon"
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
