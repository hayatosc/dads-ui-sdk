<script lang="ts">
export { default as DescriptionListItem } from './description-list.item.vue';
</script>

<script setup lang="ts">
import { normalizeClass, type HTMLAttributes } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import { styles } from '@dads-ui/styles/description-list';

interface DescriptionListProps {
  marker?: 'bullet' | 'custom';
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = defineProps<DescriptionListProps>();
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <dl
    v-bind="$attrs"
    :data-marker="props.marker"
    :class="cn(styles.root, normalizeClass(props.class))"
  >
    <slot />
  </dl>
</template>
