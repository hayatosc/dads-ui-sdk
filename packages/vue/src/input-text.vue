<script setup lang="ts">
import { cn } from 'cn';
import { computed, normalizeClass, useTemplateRef, type InputHTMLAttributes } from 'vue';
import { styles } from '@dads-ui/styles/input-text';
import FieldParts from './field-parts.vue';
import { useNativeTextEdit } from './field-parts.text-edit';
import { useTextFieldReset } from './field-parts.text-reset';

// Type native attrs for callers but leave them as fallthrough attrs at runtime.
interface InputTextProps
  extends /* @vue-ignore */ Omit<
    InputHTMLAttributes,
    'type' | 'placeholder' | 'value' | 'aria-disabled'
  > {
  label: string;
  supportText?: string | undefined;
  errorText?: string | undefined;
  modelValue?: string | undefined;
  modelModifiers?: { trim?: boolean } | undefined;
  'onUpdate:modelValue'?: ((value: string) => void) | undefined;
  defaultValue?: string | undefined;
  blockSize?: 'sm' | 'md' | 'lg';
  type?: 'text' | 'email' | 'tel' | 'url' | 'password';
  id?: string | undefined;
  class?: InputHTMLAttributes['class'];
  disabled?: boolean | undefined;
  readonly?: boolean | undefined;
  required?: boolean | undefined;
  ariaDescribedby?: InputHTMLAttributes['aria-describedby'];
  ariaInvalid?: InputHTMLAttributes['aria-invalid'];
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<InputTextProps>(), { blockSize: 'lg', type: 'text' });
const emit = defineEmits<{ 'update:modelValue': [value: string] }>();
defineSlots<{ label?: () => unknown }>();

const input = useTemplateRef<HTMLInputElement>('input');
defineExpose({ input });

const hasModelConsumer = (): boolean =>
  controlled.value || props['onUpdate:modelValue'] !== undefined;
const { controlled, vNativeTextEdit } = useNativeTextEdit({
  value: () => props.modelValue,
  trim: () => props.modelModifiers?.trim,
  update: (value) => updateModel(value),
  beforeReconcile: () => captureReset(),
  needsCompositionFallback: hasModelConsumer,
});
const { captureReset, updateModel } = useTextFieldReset(input, {
  bound: hasModelConsumer,
  controlled: () => controlled.value,
  read: () => props.modelValue,
  write: (value) => emit('update:modelValue', value),
});
const inputProps = computed(() => ({
  class: cn(styles.input, normalizeClass(props.class)),
  type: props.type,
  'data-size': props.blockSize,
  disabled: props.disabled,
  readonly: props.readonly,
  required: props.required,
  // Omit the key when controlled so hydration leaves the server's reset default intact.
  ...(controlled.value ? {} : { '^value': props.defaultValue }),
}));
</script>

<template>
  <FieldParts
    :id="id"
    :label="label"
    :support-text="supportText"
    :error-text="errorText"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :ariaDescribedby="ariaDescribedby"
    :ariaInvalid="ariaInvalid"
  >
    <template v-if="$slots.label" #label><slot name="label" /></template>
    <template #default="control">
      <span :class="styles.root">
        <input
          v-native-text-edit="modelValue"
          ref="input"
          v-bind="{ ...$attrs, ...control, ...inputProps }"
        />
      </span>
    </template>
  </FieldParts>
</template>
