<script setup lang="ts">
import { cn } from 'cn';
import { computed, normalizeClass, type AnchorHTMLAttributes } from 'vue';
import { styles } from '@dads-ui/styles/utility-link';

// Type native anchor attrs for callers but leave them as fallthrough attrs at runtime.
interface UtilityLinkProps extends /* @vue-ignore */ AnchorHTMLAttributes {
  href: string;
  target?: AnchorHTMLAttributes['target'];
  newTabLabel?: string;
  class?: AnchorHTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<UtilityLinkProps>(), { newTabLabel: '新規タブで開きます' });
defineSlots<{
  default: () => unknown;
  'lead-icon'?: () => unknown;
  'tail-icon'?: () => unknown;
}>();

const opensNewTab = computed(() => props.target?.toLowerCase() === '_blank');
</script>

<template>
  <a
    v-bind="$attrs"
    :href="href"
    :target="target"
    :class="cn(styles.root, normalizeClass(props.class))"
  >
    <template v-if="$slots['lead-icon']">
      <span :class="styles.leadIcon" aria-hidden="true"><slot name="lead-icon" /></span>
      {{ ' ' }}
    </template>
    <span :class="styles.label"><slot /></span>
    <template v-if="$slots['tail-icon'] || opensNewTab">
      {{ ' ' }}
      <span
        v-if="$slots['tail-icon']"
        :class="styles.tailIcon"
        :role="opensNewTab ? 'img' : undefined"
        :aria-label="opensNewTab ? newTabLabel : undefined"
        :aria-hidden="opensNewTab ? undefined : true"
      >
        <slot name="tail-icon" />
      </span>
      <svg
        v-else
        :class="styles.tailIcon"
        role="img"
        :aria-label="newTabLabel"
        width="16"
        height="16"
        viewBox="0 0 48 48"
        fill="currentColor"
      >
        <path d="M22 6V9H9V39H39V26H42V42H6V6H22ZM42 6V20H39V11.2L21 29L19 27L36.8 9H28V6H42Z" />
      </svg>
    </template>
  </a>
</template>
