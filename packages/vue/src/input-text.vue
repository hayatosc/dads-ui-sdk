<script setup lang="ts">
import { cn } from '@dads-ui/styles/dads-cn';
import { computed, normalizeClass, useTemplateRef, type InputHTMLAttributes } from 'vue';
import { isAriaDisabled } from '@dads-ui/core/aria-disabled';
import { styles } from '@dads-ui/styles/input-text';
import FieldParts from './field-parts.vue';
import { useNativeTextEdit } from './field-parts.text-edit';
import { useTextFieldReset } from './field-parts.text-reset';
import { typedAttrs } from './typed-attrs';

interface InputTextProps {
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
  ariaDisabled?: InputHTMLAttributes['aria-disabled'];
  ariaDescribedby?: InputHTMLAttributes['aria-describedby'];
  ariaInvalid?: InputHTMLAttributes['aria-invalid'];
}

defineOptions({ inheritAttrs: false });
const Attrs =
  typedAttrs<
    Omit<InputHTMLAttributes, keyof InputTextProps | 'placeholder' | 'value' | 'maxlength'>
  >();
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
// DADS keeps an aria-disabled field focusable and read-only rather than natively disabled.
const inert = computed(() => isAriaDisabled(props.ariaDisabled));
const inputProps = computed(() => ({
  class: cn(styles.input, normalizeClass(props.class)),
  type: props.type,
  'data-size': props.blockSize,
  disabled: props.disabled,
  readonly: props.readonly || inert.value,
  required: props.required,
  'aria-disabled': props.ariaDisabled,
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
    :disabled="disabled || inert"
    :readonly="readonly"
    :required="required"
    :ariaDescribedby="ariaDescribedby"
    :ariaInvalid="ariaInvalid"
  >
    <template v-if="$slots.label" #label><slot name="label" /></template>
    <template #default="control">
      <span :class="styles.root">
        <Attrs v-slot="native" v-bind="$attrs">
          <input
            v-native-text-edit="modelValue"
            ref="input"
            v-bind="{ ...native, ...control, ...inputProps }"
          />
        </Attrs>
      </span>
    </template>
  </FieldParts>
</template>
