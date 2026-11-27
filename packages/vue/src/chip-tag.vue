<script setup lang="ts">
import { cn } from 'cn';
import { normalizeClass, type ButtonHTMLAttributes } from 'vue';
import { styles } from '@dads-ui/styles/chip-tag';

// Use for a removable selection, not for deleting stored data.
interface ChipTagProps extends /* @vue-ignore */ Omit<ButtonHTMLAttributes, 'type' | 'aria-label'> {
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
</script>

<template>
  <button
    v-bind="{ ...$attrs, type: 'button', 'aria-label': removeLabel ?? `${label}を解除` }"
    :disabled="disabled || $attrs['aria-disabled'] === true || $attrs['aria-disabled'] === 'true'"
    :class="cn(styles.root, normalizeClass(props.class))"
    @click="emit('remove')"
  >
    <span v-if="$slots.icon" aria-hidden="true"><slot name="icon" /></span>
    <span>{{ label }}</span>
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
</template>
