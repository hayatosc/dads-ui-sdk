<script lang="ts">
export interface ApplicationTabProps {
  label: string;
  items: readonly { value: string; label: string; disabled?: boolean }[];
  position: 'top' | 'bottom' | 'left' | 'right';
  modelValue?: string | null | undefined;
  defaultValue?: string | null | undefined;
  activation?: 'automatic' | 'manual' | undefined;
  loop?: boolean | undefined;
}
</script>

<script setup lang="ts">
import { computed } from 'vue';
import { isComposing, isRTL } from '@ui-sdk/core';
import { createTabsController, Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/vue/tabs';
import { alternateTabIndex, alternateTabStep } from '@dads-ui/core/tab.model';
import { styles } from '@dads-ui/styles/tab';

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<ApplicationTabProps>(), {
  activation: 'automatic',
  loop: false,
});
const emit = defineEmits<{ 'update:modelValue': [value: string | null] }>();
defineSlots<{
  label?: (props: { value: string; label: string }) => unknown;
  panel?: (props: { value: string }) => unknown;
}>();

const controller = createTabsController();
const vertical = computed(() => props.position === 'left' || props.position === 'right');
const parts = computed(() =>
  props.position === 'bottom' ? (['panels', 'list'] as const) : (['list', 'panels'] as const),
);
const initialValue = computed(() =>
  props.defaultValue === undefined
    ? (props.items.find((item) => !item.disabled)?.value ?? null)
    : props.defaultValue,
);

// The SDK handles the primary axis, Home/End and activation. DADS also accepts the other axis.
function moveOnAlternateAxis(event: KeyboardEvent, index: number) {
  const button = event.currentTarget;
  if (
    !(button instanceof HTMLButtonElement) ||
    event.target !== button ||
    event.defaultPrevented ||
    isComposing(event) ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey
  )
    return;
  const rtl =
    vertical.value && (event.key === 'ArrowLeft' || event.key === 'ArrowRight') && isRTL(button);
  const step = alternateTabStep(event.key, vertical.value, rtl);
  if (step === undefined) return;

  event.preventDefault();
  const next = alternateTabIndex(index, step, props.items.length, props.loop);
  const item = props.items[next];
  const target = button.parentElement?.children.item(next);
  if (!item || next === index || !(target instanceof HTMLButtonElement)) return;
  target.focus();
  if (props.activation !== 'manual') {
    controller.select(item.value, { reason: 'list-navigation', event });
  }
}
</script>

<template>
  <Tabs
    v-bind="$attrs"
    :controller="controller"
    :value="modelValue"
    :default-value="initialValue"
    :orientation="vertical ? 'vertical' : 'horizontal'"
    :activation="activation"
    :loop="loop"
    data-mode="application"
    :data-position="position"
    @update:value="emit('update:modelValue', $event)"
  >
    <template v-for="part in parts" :key="part">
      <TabsList v-if="part === 'list'" :class="styles.list" :aria-label="label">
        <TabsTab
          v-for="({ value, label: tabLabel, disabled = false }, index) in items"
          :key="value"
          :class="styles.tab"
          :value="value"
          :disabled="disabled"
          @keydown="moveOnAlternateAxis($event, index)"
        >
          <span><slot name="label" :value="value" :label="tabLabel">{{ tabLabel }}</slot></span>
        </TabsTab>
      </TabsList>
      <div v-else :class="styles.panels">
        <TabsPanel
          v-for="{ value } in items"
          :key="value"
          :class="styles.panel"
          :value="value"
          keep-mounted
        >
          <slot name="panel" :value="value" />
        </TabsPanel>
      </div>
    </template>
  </Tabs>
</template>
