<script setup lang="ts">
import { cn } from 'cn';
import { normalizeClass, useId, type HTMLAttributes } from 'vue';
import { styles } from '@dads-ui/styles/breadcrumb';

interface BreadcrumbAncestor {
  href: string;
  label: string;
}

interface BreadcrumbProps extends /* @vue-ignore */ HTMLAttributes {
  // Ancestor hrefs must be distinct because they key the list items.
  ancestors: readonly BreadcrumbAncestor[];
  current: string;
  label?: string;
  showLabel?: boolean;
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<BreadcrumbProps>(), { label: '現在位置' });
// Use non-interactive slot content: ancestors are already links and the current page is not a tab stop.
defineSlots<{
  ancestor?: (props: { ancestor: BreadcrumbAncestor }) => unknown;
  current?: () => unknown;
}>();
const labelId = useId();

function resolveAriaLabelledBy(attrs: Record<string, unknown>) {
  const labelledBy = attrs['aria-labelledby'];
  if (typeof labelledBy === 'string') return labelledBy;
  return attrs['aria-label'] == null ? labelId : undefined;
}
</script>

<template>
  <nav
    v-bind="$attrs"
    :aria-labelledby="resolveAriaLabelledBy($attrs)"
    :class="cn(styles.root, normalizeClass(props.class))"
  >
    <span :id="labelId" :class="showLabel ? styles.label : styles.hiddenLabel">{{ label }}</span>
    <ol role="list" :class="styles.list">
      <li v-for="ancestor in ancestors" :key="ancestor.href" :class="styles.item">
        <a :href="ancestor.href" :class="styles.link">
          <slot name="ancestor" :ancestor="ancestor">{{ ancestor.label }}</slot>
        </a>
        <span aria-hidden="true" :class="styles.separator">
          <svg :class="styles.separatorIcon" width="12" height="12" viewBox="0 0 12 12">
            <path d="M4.5 11L4 10.5L8 6.5L4 2.5L4.5 2L9 6.5L4.5 11Z" fill="currentColor" />
          </svg>
        </span>
      </li>
      <li :class="styles.item" aria-current="page">
        <slot name="current">{{ current }}</slot>
      </li>
    </ol>
  </nav>
</template>
