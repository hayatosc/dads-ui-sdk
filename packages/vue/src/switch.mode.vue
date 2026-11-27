<script setup lang="ts">
import type { FieldsetHTMLAttributes } from 'vue';
import FieldGroup from './field-parts.group.vue';
import ModeButtons, { type SwitchModeOption } from './switch.mode-buttons.vue';

interface SwitchModeProps
  extends /* @vue-ignore */ Omit<FieldsetHTMLAttributes, 'name' | 'aria-disabled'> {
  label: string;
  options: readonly [SwitchModeOption, SwitchModeOption];
  modelValue: string;
  id?: string | undefined;
  name?: string | undefined;
  form?: string | undefined;
  disabled?: boolean | undefined;
  supportText?: string | undefined;
  errorText?: string | undefined;
  class?: FieldsetHTMLAttributes['class'];
  ariaDescribedby?: FieldsetHTMLAttributes['aria-describedby'];
  ariaInvalid?: FieldsetHTMLAttributes['aria-invalid'];
}

defineOptions({ inheritAttrs: false });
const props = defineProps<SwitchModeProps>();
const emit = defineEmits<{ 'update:modelValue': [value: string] }>();
defineSlots<{ label?: () => unknown }>();
</script>

<template>
  <FieldGroup
    v-bind="{ ...$attrs, 'aria-disabled': undefined }"
    :id="id"
    :label="label"
    :support-text="supportText"
    :error-text="errorText"
    :aria-describedby="ariaDescribedby"
    :aria-invalid="ariaInvalid"
    :form="form"
    :disabled="disabled"
  >
    <template v-if="$slots.label" #label><slot name="label" /></template>
    <ModeButtons
      :model-value="modelValue"
      :options="options"
      :name="name"
      :form="form"
      :class="props.class"
      @update:model-value="emit('update:modelValue', $event)"
    />
  </FieldGroup>
</template>
