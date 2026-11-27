<script lang="ts">
export interface ServiceTabProps {
  label: string;
  items: readonly { value: string; label: string }[];
  position: 'top' | 'bottom' | 'left' | 'right';
  headingLevel?: 1 | 2 | 3 | 4 | 5 | undefined;
}
</script>

<script setup lang="ts">
import { computed, nextTick, ref, useId } from 'vue';
import { styles } from '@dads-ui/styles/tab';

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<ServiceTabProps>(), { headingLevel: 2 });
defineSlots<{ panel?: (props: { value: string }) => unknown }>();

const id = useId();
const selectedValue = ref(props.items[0]?.value);
const activeValue = computed(() =>
  props.items.some(({ value }) => value === selectedValue.value)
    ? selectedValue.value
    : props.items[0]?.value,
);
const parts = computed(() =>
  props.position === 'bottom' ? (['panels', 'list'] as const) : (['list', 'panels'] as const),
);
const panelHeadings = new Map<string, HTMLElement>();

function setPanelHeading(value: string, element: unknown) {
  if (element instanceof HTMLElement) panelHeadings.set(value, element);
  else panelHeadings.delete(value);
}

async function revealPanel(value: string) {
  selectedValue.value = value;
  // Reveal before focusing, including when the current link is activated again.
  await nextTick();
  if (activeValue.value === value) panelHeadings.get(value)?.focus();
}
</script>

<template>
  <component :is="`h${headingLevel}`" :id="`${id}-label`">{{ label }}</component>
  <div v-bind="{ ...$attrs, 'data-mode': 'service', 'data-position': position }">
    <template v-for="part in parts" :key="part">
      <ul v-if="part === 'list'" :class="styles.list" :aria-labelledby="`${id}-label`">
        <li v-for="({ value, label: tabLabel }, index) in items" :key="value">
          <a
            :class="styles.tab"
            :href="`#${id}-panel-${index}`"
            :aria-current="value === activeValue || undefined"
            @click.prevent="revealPanel(value)"
          >
            <span>{{ tabLabel }}</span>
          </a>
        </li>
      </ul>
      <div v-else :class="styles.panels">
        <div
          v-for="({ value, label: tabLabel }, index) in items"
          :id="`${id}-panel-${index}`"
          :key="value"
          :class="styles.panel"
          :hidden="value !== activeValue"
        >
          <component
            :is="`h${headingLevel + 1}`"
            :ref="(element: unknown) => setPanelHeading(value, element)"
            :class="styles.panelHeading"
            tabindex="-1"
          >
            {{ tabLabel }}
          </component>
          <slot name="panel" :value="value" />
        </div>
      </div>
    </template>
  </div>
</template>
