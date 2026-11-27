<script setup lang="ts">
import { normalizeClass, type FieldsetHTMLAttributes } from 'vue';
import { cn } from 'cn';
import { parts, styles } from '@dads-ui/styles/table-control';

interface TableControlPageSizeProps
  extends /* @vue-ignore */ Pick<FieldsetHTMLAttributes, 'disabled'> {
  options: readonly number[];
  size: number;
  class?: FieldsetHTMLAttributes['class'];
}

const props = defineProps<TableControlPageSizeProps>();
const emit = defineEmits<{ select: [size: number] }>();
</script>

<template>
  <fieldset :class="cn(styles.sizes, normalizeClass(props.class))">
    <legend :class="parts.span">1ページあたりの表示件数</legend>
    <span aria-hidden="true">表示件数</span>
    <button
      v-for="option in options"
      :key="option"
      type="button"
      :class="styles.textButton"
      :aria-pressed="size === option"
      @click="emit('select', option)"
    >
      {{ option }}件
    </button>
  </fieldset>
</template>
