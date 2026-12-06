<script setup lang="ts">
import { cn } from '@dads-ui/styles/dads-cn';
import { normalizeClass, useAttrs, type ButtonHTMLAttributes } from 'vue';
import { isAriaDisabled } from '@dads-ui/core/aria-disabled';
import { styles } from '@dads-ui/styles/chip-tag';
import { typedAttrs } from '../typed-attrs';

// Use for a removable selection, not for deleting stored data.
interface ChipTagProps {
  label: string;
  removeLabel?: string;
  disabled?: boolean;
  class?: ButtonHTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = defineProps<ChipTagProps>();
const emit = defineEmits<{ remove: [] }>();
defineSlots<{
  // Only decorative, non-interactive content belongs inside the button.
  icon?: () => unknown;
}>();

const Attrs = typedAttrs<Omit<ButtonHTMLAttributes, keyof ChipTagProps | 'type' | 'aria-label'>>();
const attrs = useAttrs();
const isInert = () => isAriaDisabled(attrs['aria-disabled']);
// DADS keeps an aria-disabled button in the tab order, so cancel its activation instead.
function preventActivation(event: MouseEvent) {
  event.preventDefault();
  event.stopImmediatePropagation();
}
</script>

<template>
  <Attrs v-slot="native" v-bind="$attrs">
    <button
      v-bind="{
        ...native,
        type: 'button',
        'aria-label': removeLabel ?? `${label}を解除`,
        ...(isInert() && { onClickCapture: preventActivation }),
      }"
      :disabled="disabled"
      :class="cn(styles.root, normalizeClass(props.class))"
      @click="emit('remove')"
    >
      <span v-if="$slots.icon" aria-hidden="true" :class="styles.icon"><slot name="icon" /></span>
      <span :class="styles.label">{{ label }}</span>
      <svg
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
      >
        <path d="m3 3 10 10M13 3 3 13" />
      </svg>
    </button>
  </Attrs>
</template>
