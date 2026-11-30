<script lang="ts">
import type { StepState } from '@dads-ui/styles/step-navigation';

export interface NavigationStep {
  id: string;
  title?: string;
  description?: string;
  state?: StepState;
  /** Omit for steps without an available destination. */
  href?: string;
}
</script>

<script setup lang="ts">
import { computed, normalizeClass, type HTMLAttributes } from 'vue';
import { stepProgressSummary } from '@dads-ui/core/step-navigation.model';
import { stepNavigationClasses } from '@dads-ui/styles/step-navigation';
import StepNavigationBadge from './step-navigation.badge.vue';
import { typedAttrs } from './typed-attrs';

interface StepNavigationProps {
  steps: readonly NavigationStep[];
  currentId: string;
  label?: string;
  summary?: string;
  orientation?: 'horizontal' | 'vertical';
  size?: 'normal' | 'small';
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<StepNavigationProps>(), {
  label: '手続きのステップ',
  orientation: 'horizontal',
  size: 'normal',
});
defineSlots<{
  [name: `title-${string}` | `description-${string}`]: () => unknown;
}>();

const currentIndex = computed(() => props.steps.findIndex((step) => step.id === props.currentId));
const items = computed(() =>
  props.steps.map((step, index) => {
    const current = index === currentIndex.value;
    const state = step.state ?? (current ? 'reached' : undefined);
    return { step, current, state, href: step.href?.trim() || undefined };
  }),
);
const Attrs = typedAttrs<Omit<HTMLAttributes, keyof StepNavigationProps>>();

const root = computed(() => (items.value.some(({ href }) => href) ? 'nav' : 'section'));
const classes = computed(() =>
  stepNavigationClasses(props.size, props.orientation, normalizeClass(props.class)),
);
</script>

<template>
  <Attrs v-slot="native" v-bind="$attrs">
    <component
      :is="root"
      :aria-label="label"
      v-bind="native"
      :data-size="size"
      :data-orientation="orientation"
      :class="classes.root"
    >
      <p :class="classes.summary">
        {{ summary ?? stepProgressSummary(items.length, currentIndex) }}
      </p>
      <ol role="list" :class="classes.list">
        <li
          v-for="({ step, current, state, href }, index) in items"
          :key="step.id"
          :class="classes.step"
          :aria-current="current ? 'step' : undefined"
          v-bind="{
            'data-state': state,
            'data-first': index === 0 || undefined,
            'data-last': index === items.length - 1 || undefined,
          }"
        >
          <component
            :is="href ? 'a' : 'span'"
            :href="href"
            :class="href ? classes.link : classes.header"
          >
            <span :class="classes.summary">ステップ</span>
            <span :class="classes.number(state, current, !!href)">
              {{ index + 1 }}
              <StepNavigationBadge v-if="state" :state="state" :small="size === 'small'" />
            </span>
            <span v-if="step.title || $slots[`title-${step.id}`]" :class="classes.title">
              <slot :name="`title-${step.id}`">{{ step.title }}</slot>
            </span>
          </component>
          <p
            v-if="step.description || $slots[`description-${step.id}`]"
            :class="classes.description"
          >
            <slot :name="`description-${step.id}`">{{ step.description }}</slot>
          </p>
        </li>
      </ol>
    </component>
  </Attrs>
</template>
