<script setup lang="ts">
import { normalizeClass, type HTMLAttributes } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import { styles } from '@dads-ui/styles/card';
import { typedAttrs } from '../typed-attrs';

interface CardTitleProps {
  level?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<CardTitleProps>(), { level: 'h2' });
defineSlots<{ default?: () => unknown }>();

const Attrs = typedAttrs<Omit<HTMLAttributes, keyof CardTitleProps>>();
</script>

<template>
  <Attrs v-slot="native" v-bind="$attrs">
    <component :is="level" v-bind="native" :class="cn(styles.title, normalizeClass(props.class))">
      <slot />
    </component>
  </Attrs>
</template>
