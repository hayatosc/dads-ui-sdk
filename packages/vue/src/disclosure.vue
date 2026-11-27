<script setup lang="ts">
import {
  nextTick,
  normalizeClass,
  ref,
  useId,
  useTemplateRef,
  type DetailsHTMLAttributes,
} from 'vue';
import { cn } from 'cn';
import { parts, styles } from '@dads-ui/styles/disclosure';

interface DisclosureProps extends /* @vue-ignore */ Omit<DetailsHTMLAttributes, 'open'> {
  open?: boolean | undefined;
  defaultOpen?: boolean;
  backLinkLabel?: string;
  class?: DetailsHTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<DisclosureProps>(), { open: undefined });
const emit = defineEmits<{ 'update:open': [open: boolean] }>();
defineSlots<{
  summary: () => unknown;
  default?: () => unknown;
}>();

const summaryId = useId();
const details = useTemplateRef<HTMLDetailsElement>('details');
const uncontrolledOpen = ref(props.defaultOpen ?? false);

function hasOpenGroupMember(element: HTMLDetailsElement) {
  const name = element.getAttribute('name');
  if (!name) return false;

  const root = element.getRootNode() as Document | DocumentFragment | Element;
  const selector = 'details[name][open]';
  const matchesGroup = (member: Element) =>
    member.namespaceURI === element.namespaceURI && member.getAttribute('name') === name;
  return (
    ('matches' in root && root.matches(selector) && matchesGroup(root)) ||
    Array.from(root.querySelectorAll(selector)).some(matchesGroup)
  );
}

async function syncOpen() {
  const current = details.value?.open;
  if (current === undefined || current === (props.open ?? uncontrolledOpen.value)) return;
  if (props.open === undefined) uncontrolledOpen.value = current;
  emit('update:open', current);

  // If the parent declines the change, Vue has no prop update to patch the native state.
  await nextTick();
  const element = details.value;
  const open = props.open;
  if (!element || open === undefined || element.open === open) return;
  // Conflicting open props must not trigger repeated closes in a native name group.
  if (open && hasOpenGroupMember(element)) return;
  element.open = open;
}
</script>

<template>
  <details
    ref="details"
    @toggle="syncOpen"
    v-bind="$attrs"
    :open="open ?? uncontrolledOpen"
    :class="cn(parts.root, normalizeClass(props.class))"
  >
    <summary :id="summaryId" :class="styles.summary">
      <svg :class="styles.icon" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="currentColor" />
        <circle :class="styles.iconCircle" cx="12" cy="12" r="8" fill="currentColor" />
        <path :class="styles.iconTriangle" d="M17 10H7L12 15L17 10Z" fill="Canvas" />
      </svg>
      <slot name="summary" />
    </summary>
    <div :class="styles.content">
      <slot />
      <a v-if="backLinkLabel" :class="styles.backLink" :href="`#${summaryId}`">
        <svg
          :class="styles.backLinkIcon"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M6 7V14.5C6 16.8 8.2 19 10.5 19C12.8 19 15 16.8 15 14.5V6M10.709 9.7L15 5.414L19.291 9.7"
            stroke="currentColor"
            stroke-width="2"
          />
        </svg>
        {{ backLinkLabel }}
      </a>
    </div>
  </details>
</template>
