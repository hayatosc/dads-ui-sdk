<script lang="ts">
export type { TocItem } from './toc.list.vue';
</script>

<script setup lang="ts">
import {
  normalizeClass,
  onMounted,
  onUnmounted,
  shallowRef,
  useId,
  type HTMLAttributes,
} from 'vue';
import { cn } from 'cn';
import { styles } from '@dads-ui/styles/toc';
import TocList, { type TocItem } from './toc.list.vue';

interface TocProps extends /* @vue-ignore */ HTMLAttributes {
  items: readonly TocItem[];
  heading?: string;
  level?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  border?: 'solid' | 'dotted';
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<TocProps>(), { heading: 'このページの目次', level: 'h2' });
const headingId = useId();
const currentTargetId = shallowRef<string>();

function updateCurrentTarget() {
  currentTargetId.value = window.location.hash
    ? document.querySelector(':target')?.id || undefined
    : undefined;
}

function getInitialTargetId() {
  // Client-rendered headings may not have been present for initial fragment navigation.
  const fragment = window.location.hash.slice(1);
  if (!fragment || document.getElementById(fragment)) return fragment || undefined;
  try {
    return decodeURIComponent(fragment);
  } catch {
    return undefined;
  }
}

onMounted(() => {
  updateCurrentTarget();
  currentTargetId.value ??= getInitialTargetId();
  window.addEventListener('hashchange', updateCurrentTarget);
});
onUnmounted(() => window.removeEventListener('hashchange', updateCurrentTarget));
</script>

<template>
  <nav
    v-bind="{ ...$attrs, 'aria-labelledby': headingId, 'data-border': border }"
    :class="cn(styles.root, normalizeClass(props.class))"
  >
    <component :is="level" :id="headingId" :class="styles.heading">{{ heading }}</component>
    <TocList :items="items" :current-target-id="currentTargetId" />
  </nav>
</template>
