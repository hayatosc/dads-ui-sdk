<script setup lang="ts">
import { normalizeClass, type FieldsetHTMLAttributes } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import { parts, styles } from '@dads-ui/styles/table-control';
import { typedAttrs } from '../typed-attrs';

interface TableControlPageSizeProps {
  options: readonly number[];
  size: number;
  class?: FieldsetHTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = defineProps<TableControlPageSizeProps>();
const emit = defineEmits<{ select: [size: number] }>();
const Attrs = typedAttrs<Pick<FieldsetHTMLAttributes, 'disabled'>>();
</script>

<template>
  <Attrs v-slot="native" v-bind="$attrs">
    <fieldset v-bind="native" :class="cn(styles.sizes, normalizeClass(props.class))">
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
  </Attrs>
</template>
