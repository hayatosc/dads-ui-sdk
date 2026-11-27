<script setup lang="ts">
import { computed, normalizeClass, type HTMLAttributes } from 'vue';
import { cn } from 'cn';
import { styles } from '@dads-ui/styles/tab';
import ApplicationTab, { type ApplicationTabProps } from './tab.application.vue';
import ServiceTab, { type ServiceTabProps } from './tab.service.vue';

interface TabLayoutProps extends /* @vue-ignore */ HTMLAttributes {
  label: string;
  position?: ApplicationTabProps['position'];
  class?: HTMLAttributes['class'];
}

type TabProps = TabLayoutProps &
  (
    | {
        mode?: 'service';
        currentValue?: never;
        items: ServiceTabProps['items'];
        headingLevel?: ServiceTabProps['headingLevel'];
      }
    | {
        mode: 'application';
        currentValue?: never;
        items: ApplicationTabProps['items'];
        modelValue?: string | null;
        defaultValue?: string | null;
        activation?: 'automatic' | 'manual';
        loop?: boolean;
      }
    | {
        mode: 'links';
        currentValue: string;
        items: readonly { value: string; label: string; href: string }[];
      }
  );

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<TabProps>(), { position: 'top' });
const emit = defineEmits<{ 'update:modelValue': [value: string | null] }>();
defineSlots<{
  label?: (props: { value: string; label: string }) => unknown;
  panel?: (props: { value: string }) => unknown;
}>();
const rootClass = computed(() => cn(styles.root, normalizeClass(props.class)));
</script>

<template>
  <ApplicationTab
    v-if="props.mode === 'application'"
    v-bind="$attrs"
    :class="rootClass"
    :label="props.label"
    :items="props.items"
    :position="props.position"
    :model-value="props.modelValue"
    :default-value="props.defaultValue"
    :activation="props.activation"
    :loop="props.loop"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <template #label="scope"><slot name="label" v-bind="scope">{{ scope.label }}</slot></template>
    <template #panel="scope"><slot name="panel" v-bind="scope" /></template>
  </ApplicationTab>
  <div
    v-else-if="props.mode === 'links'"
    v-bind="{ ...$attrs, 'data-mode': 'links', 'data-position': props.position }"
    :class="rootClass"
  >
    <ul :class="styles.list" :aria-label="props.label">
      <li v-for="{ value, label, href } in props.items" :key="value">
        <a
          :class="styles.tab"
          :href="href"
          :aria-current="value === props.currentValue ? 'page' : undefined"
        >
          <span><slot name="label" :value="value" :label="label">{{ label }}</slot></span>
        </a>
      </li>
    </ul>
  </div>
  <ServiceTab
    v-else
    v-bind="$attrs"
    :class="rootClass"
    :label="props.label"
    :items="props.items"
    :position="props.position"
    :heading-level="props.headingLevel"
  >
    <template #panel="scope"><slot name="panel" v-bind="scope" /></template>
  </ServiceTab>
</template>
