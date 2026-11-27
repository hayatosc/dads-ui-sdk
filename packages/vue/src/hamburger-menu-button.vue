<script setup lang="ts">
import { computed, normalizeClass, useTemplateRef, type ButtonHTMLAttributes } from 'vue';
import { cn } from 'cn';
import { hamburgerMenuButtonView } from '@dads-ui/core/hamburger-menu-button.model';
import { styles } from '@dads-ui/styles/hamburger-menu-button';

// Type native attrs for callers but leave them as fallthrough attrs at runtime.
interface HamburgerMenuButtonProps extends /* @vue-ignore */ ButtonHTMLAttributes {
  expanded: boolean;
  controls: string;
  label?: string;
  closeLabel?: string;
  compact?: boolean;
  disabled?: boolean;
  class?: ButtonHTMLAttributes['class'];
  type?: never;
  'aria-controls'?: never;
  'aria-expanded'?: never;
}

defineOptions({ inheritAttrs: false });
const props = defineProps<HamburgerMenuButtonProps>();
const emit = defineEmits<{ 'update:expanded': [expanded: boolean] }>();
const button = useTemplateRef<HTMLButtonElement>('button');
defineExpose({ button });

const view = computed(() =>
  hamburgerMenuButtonView(props.expanded, props.compact, props.label, props.closeLabel),
);

function requestToggle(event: MouseEvent) {
  if (!event.defaultPrevented) emit('update:expanded', !props.expanded);
}
</script>

<template>
  <button
    ref="button"
    v-bind="{ ...$attrs, type: 'button', 'aria-expanded': expanded, 'aria-controls': controls }"
    :disabled="disabled || $attrs['aria-disabled'] === true || $attrs['aria-disabled'] === 'true'"
    :class="cn(compact ? styles.hamburgerMenuIconButton : styles.root, normalizeClass(props.class))"
    @click="requestToggle"
  >
    <svg
      aria-hidden="true"
      :class="compact ? styles.hamburgerMenuIconButtonIcon : styles.icon"
      :viewBox="view.icon.viewBox"
      fill="currentColor"
    >
      <path :d="view.icon.path" />
    </svg>
    <span>{{ view.text }}</span>
  </button>
</template>
