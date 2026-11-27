<script setup lang="ts">
import { cn } from 'cn';
import { normalizeClass, type ButtonHTMLAttributes } from 'vue';
import { styles } from '@dads-ui/styles/scroll-top-button';

interface ScrollTopButtonProps
  extends /* @vue-ignore */ Omit<ButtonHTMLAttributes, 'type' | 'aria-label'> {
  /** A focusable heading or landmark at the start of the page, e.g. tabindex="-1". */
  topTarget: HTMLElement | null;
  label?: string;
  disabled?: boolean | 'true' | 'false';
  ariaDisabled?: ButtonHTMLAttributes['aria-disabled'];
  class?: ButtonHTMLAttributes['class'];
}

// Deprecated: for legacy screens only. Prefer native browser navigation in new designs.
defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<ScrollTopButtonProps>(), {
  label: 'ページの先頭へ戻る',
  ariaDisabled: undefined,
});

function scrollToTop() {
  props.topTarget?.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'instant' });
}
</script>

<template>
  <button
    v-bind="$attrs"
    type="button"
    :disabled="disabled || ariaDisabled === true || ariaDisabled === 'true'"
    :aria-disabled="ariaDisabled"
    :aria-label="label"
    :class="cn(styles.root, normalizeClass(props.class))"
    @click="scrollToTop"
  >
    <svg aria-hidden="true" width="15" height="16" viewBox="0 0 15 16">
      <path
        d="M6.75 15.5L6.75 3.37303L1.05383 9.06918L0 7.99998L7.49997 0.5L15 7.99998L13.9461 9.06918L8.24995 3.37303L8.24995 15.5H6.75Z"
        fill="currentColor"
      />
    </svg>
  </button>
</template>
