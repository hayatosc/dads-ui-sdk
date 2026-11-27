<script setup lang="ts">
import { normalizeClass, type HTMLAttributes } from 'vue';
import { cn } from 'cn';
import { styles } from '@dads-ui/styles/image';

interface ImageAreaProps extends /* @vue-ignore */ HTMLAttributes {
  bordered?: boolean;
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<ImageAreaProps>(), { bordered: true });
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <div
    v-bind="{ 'data-bordered': bordered ? '' : undefined, ...$attrs }"
    :class="cn(styles.imageArea, normalizeClass(props.class))"
  >
    <slot />
  </div>
</template>
