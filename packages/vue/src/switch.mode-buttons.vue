<script lang="ts">
export interface SwitchModeOption {
  label: string;
  value: string;
}
</script>

<script setup lang="ts">
import { cn } from '@dads-ui/styles/dads-cn';
import { normalizeClass, type HTMLAttributes } from 'vue';
import { styles } from '@dads-ui/styles/switch';
import { useFieldGroupAssociation } from './field-parts.context';

defineOptions({ inheritAttrs: false });
const props = defineProps<{
  options: readonly [SwitchModeOption, SwitchModeOption];
  modelValue: string;
  name?: string | undefined;
  form?: string | undefined;
  class?: HTMLAttributes['class'];
}>();
const emit = defineEmits<{ 'update:modelValue': [value: string] }>();
const association = useFieldGroupAssociation(() => ({}));

// Both focusable switches control the same mode, so either one selects the other value.
function toggle() {
  const [left, right] = props.options;
  emit('update:modelValue', props.modelValue === left.value ? right.value : left.value);
}
</script>

<template>
  <span :class="cn(styles.switchMode, normalizeClass(props.class))">
    <template v-for="(option, index) in options" :key="option.value">
      <button
        v-bind="association"
        type="button"
        role="switch"
        :class="styles.switchModeOption"
        :aria-checked="modelValue === option.value"
        @click="toggle"
      >
        {{ option.label }}
      </button>
      <span v-if="index === 0" :class="styles.switchModeControl" aria-hidden="true">
        <span :class="styles.switchModeRail">
          <span :class="styles.switchModeThumb" />
        </span>
      </span>
    </template>
  </span>
  <input v-if="name" type="hidden" :name="name" :value="modelValue" :form="form" />
</template>
