<script setup lang="ts">
import { computed, normalizeClass, useAttrs, useTemplateRef, type ButtonHTMLAttributes } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import { isAriaDisabled } from '@dads-ui/core/aria-disabled';
import { hamburgerMenuButtonView } from '@dads-ui/core/hamburger-menu-button.model';
import { styles } from '@dads-ui/styles/hamburger-menu-button';
import { typedAttrs } from '../typed-attrs';

interface HamburgerMenuButtonProps {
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

const Attrs = typedAttrs<Omit<ButtonHTMLAttributes, keyof HamburgerMenuButtonProps>>();
const attrs = useAttrs();
const isInert = () => isAriaDisabled(attrs['aria-disabled']);
// DADS keeps an aria-disabled button in the tab order, so cancel its activation instead.
function preventActivation(event: MouseEvent) {
  event.preventDefault();
  event.stopImmediatePropagation();
}

function requestToggle(event: MouseEvent) {
  if (!event.defaultPrevented) emit('update:expanded', !props.expanded);
}
</script>

<template>
  <Attrs v-slot="native" v-bind="$attrs">
    <button
      ref="button"
      v-bind="{
        ...native,
        type: 'button',
        'aria-expanded': expanded,
        'aria-controls': controls,
        ...(isInert() && { onClickCapture: preventActivation }),
      }"
      :disabled="disabled"
      :class="
        cn(compact ? styles.hamburgerMenuIconButton : styles.root, normalizeClass(props.class))
      "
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
      <span :class="compact ? undefined : styles.label">{{ view.text }}</span>
    </button>
  </Attrs>
</template>
