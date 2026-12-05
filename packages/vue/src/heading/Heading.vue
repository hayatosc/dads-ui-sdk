<script setup lang="ts">
import { computed, normalizeClass, type HTMLAttributes } from 'vue';
import { headingClasses, type rules, type sizes } from '@dads-ui/styles/heading';
import { typedAttrs } from '../typed-attrs';

interface HeadingProps {
  level: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  size?: keyof typeof sizes;
  chip?: boolean;
  rule?: keyof typeof rules;
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<HeadingProps>(), { size: 36 });
defineSlots<{
  default?: () => unknown;
  shoulder?: () => unknown;
  icon?: () => unknown;
}>();

function classes(hasShoulder: boolean) {
  return headingClasses(
    props.size,
    props.chip,
    hasShoulder,
    props.rule,
    normalizeClass(props.class),
  );
}

const Attrs = typedAttrs<Omit<HTMLAttributes, keyof HeadingProps>>();

const grouped = computed(() => classes(true));
const standalone = computed(() => classes(false));
</script>

<template>
  <Attrs v-slot="native" v-bind="$attrs">
    <hgroup
      v-if="$slots.shoulder"
      :class="grouped.root"
      v-bind="{ 'data-size': size, 'data-chip': chip ? '' : undefined, 'data-rule': rule }"
    >
      <p :class="grouped.shoulder"><slot name="shoulder" /></p>
      <component :is="level" v-bind="native" :class="grouped.heading">
        <span v-if="$slots.icon" :class="grouped.icon" aria-hidden="true"
          ><slot name="icon"
        /></span>
        <slot />
      </component>
    </hgroup>
    <component
      v-else
      :is="level"
      v-bind="native"
      :data-size="size"
      :data-chip="chip ? '' : undefined"
      :data-rule="rule"
      :class="standalone.root"
    >
      <span v-if="$slots.icon" :class="standalone.icon" aria-hidden="true"
        ><slot name="icon"
      /></span>
      <slot />
    </component>
  </Attrs>
</template>
