<script setup lang="ts">
import {
  normalizeClass,
  onBeforeUpdate,
  onMounted,
  onUnmounted,
  shallowRef,
  useId,
  useTemplateRef,
  type HTMLAttributes,
} from 'vue';
import { cn } from 'cn';
import { styles } from '@dads-ui/styles/header-container';

// Type native attrs for callers but leave them as fallthrough attrs at runtime.
interface HeaderContainerProps extends /* @vue-ignore */ HTMLAttributes {
  layout?: 'full' | 'slim';
  menuLabel?: string;
  closeLabel?: string;
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<HeaderContainerProps>(), {
  layout: 'full',
  menuLabel: 'メニュー',
  closeLabel: '閉じる',
});
const slots = defineSlots<{
  brand: () => unknown;
  'persistent-items'?: () => unknown;
  utilities?: () => unknown;
  navigation?: () => unknown;
  'mobile-navigation'?: () => unknown;
}>();

// Start wide on the server and during hydration; resolve the breakpoint on mount.
const wide = shallowRef(true);
const open = shallowRef(false);
const trigger = useTemplateRef<HTMLButtonElement>('trigger');
const panelId = useId();
let media: MediaQueryList | undefined;

function syncLayout({ matches }: MediaQueryList | MediaQueryListEvent) {
  wide.value = matches;
  if (matches) open.value = false;
}

onMounted(() => {
  media = window.matchMedia('(min-width: 48rem)');
  media.addEventListener('change', syncLayout);
  syncLayout(media);
});
onUnmounted(() => media?.removeEventListener('change', syncLayout));

function navigationSlot() {
  return !wide.value && slots['mobile-navigation'] ? 'mobile-navigation' : 'navigation';
}

function hasPanel() {
  return Boolean(slots.utilities || slots[navigationSlot()]);
}

// Slot presence isn't reactive; check it after Vue applies the parent update.
onBeforeUpdate(() => {
  if (open.value && !hasPanel()) open.value = false;
});

function dismissOnEscape(event: KeyboardEvent) {
  if (event.defaultPrevented || !open.value) return;
  // Let a nested native dialog consume Escape before the enclosing disclosure.
  if (
    event.target instanceof Element &&
    event.currentTarget instanceof Element &&
    event.target.closest(':modal') !== event.currentTarget.closest(':modal')
  )
    return;

  event.preventDefault();
  open.value = false;
  trigger.value?.focus();
}

function dismissOnLink(event: MouseEvent) {
  if (
    open.value &&
    !event.defaultPrevented &&
    event.target instanceof Element &&
    event.target.closest('a[href]')
  )
    open.value = false;
}
</script>

<template>
  <header
    v-bind="{ ...$attrs, 'data-layout': layout }"
    :class="cn(styles.root, normalizeClass(props.class))"
    @keydown.esc="dismissOnEscape"
  >
    <div :class="styles.brand"><slot name="brand" /></div>
    <div v-if="$slots['persistent-items']" :class="styles.persistent">
      <slot name="persistent-items" />
    </div>
    <button
      v-if="!wide && hasPanel()"
      ref="trigger"
      type="button"
      :class="styles.trigger"
      :aria-controls="panelId"
      :aria-expanded="open"
      @click="open = !open"
    >
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path
          :d="
            open
              ? 'm5 6.4 1.4-1.4L12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6Z'
              : 'M3 18v-2h18v2H3Zm0-5v-2h18v2H3Zm0-5V6h18v2H3Z'
          "
        />
      </svg>
      {{ open ? closeLabel : menuLabel }}
    </button>
    <div
      v-if="hasPanel()"
      :id="panelId"
      :key="wide ? 'wide' : 'compact'"
      :class="styles.panel"
      v-bind="{ 'data-open': open }"
      @click.left.exact="dismissOnLink"
    >
      <template
        v-for="part of layout === 'full'
          ? ['utilities', 'navigation']
          : ['navigation', 'utilities']"
        :key="part"
      >
        <div v-if="part === 'utilities' && $slots.utilities" :class="styles.utilities">
          <slot name="utilities" />
        </div>
        <div
          v-else-if="part === 'navigation' && $slots[navigationSlot()]"
          :class="navigationSlot() === 'mobile-navigation' ? styles.mobile : styles.navigation"
        >
          <slot :name="navigationSlot()" />
        </div>
      </template>
    </div>
  </header>
</template>
