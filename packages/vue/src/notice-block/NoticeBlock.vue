<script setup lang="ts">
import { computed, normalizeClass, useId, type HTMLAttributes } from 'vue';
import { noticeClasses, styles, type NoticeVariant } from '@dads-ui/styles/notice-block';
import { typedAttrs } from '../typed-attrs';

interface NoticeBlockProps {
  headingAs?: 'div' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  color?: 'gray' | 'light-blue';
  variant?: NoticeVariant;
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const Attrs = typedAttrs<Omit<HTMLAttributes, keyof NoticeBlockProps>>();
const props = withDefaults(defineProps<NoticeBlockProps>(), {
  headingAs: 'div',
  color: 'gray',
  variant: 'border-rounded',
});
defineSlots<{
  default: () => unknown;
  heading?: () => unknown;
}>();

const headingId = useId();
const classes = computed(() =>
  noticeClasses(props.color, props.variant, normalizeClass(props.class)),
);
</script>

<template>
  <Attrs v-slot="native" v-bind="$attrs">
    <div
      v-bind="{
        'aria-labelledby': $slots.heading ? headingId : undefined,
        ...native,
        'data-style': variant,
        'data-color': color,
      }"
      role="note"
      :class="classes"
    >
      <component v-if="$slots.heading" :is="headingAs" :id="headingId" :class="styles.header">
        <slot name="heading" />
      </component>
      <div :class="styles.body"><slot /></div>
    </div>
  </Attrs>
</template>
