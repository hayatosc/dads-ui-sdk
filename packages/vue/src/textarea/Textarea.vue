<script setup lang="ts">
import { cn } from '@dads-ui/styles/dads-cn';
import {
  computed,
  mergeProps,
  normalizeClass,
  shallowRef,
  useTemplateRef,
  watch,
  type TextareaHTMLAttributes,
} from 'vue';
import { isAriaDisabled } from '@dads-ui/core/aria-disabled';
import { textareaLength, textareaLengthError } from '@dads-ui/core/textarea.model';
import { styles } from '@dads-ui/styles/textarea';
import { useTextModel } from '../field-parts';
import { FieldParts } from '../field-parts';
import TextareaCounter from './TextareaCounter.vue';
import { typedAttrs } from '../typed-attrs';

interface TextareaOptions {
  label: string;
  supportText?: string | undefined;
  errorText?: string | undefined;
  modelModifiers?: { trim?: boolean } | undefined;
  'onUpdate:modelValue'?: ((value: string) => void) | undefined;
  id?: string | undefined;
  class?: TextareaHTMLAttributes['class'];
  disabled?: boolean | undefined;
  readonly?: boolean | undefined;
  required?: boolean | undefined;
  ariaDisabled?: TextareaHTMLAttributes['aria-disabled'];
  ariaDescribedby?: TextareaHTMLAttributes['aria-describedby'];
  ariaInvalid?: TextareaHTMLAttributes['aria-invalid'];
}

type TextareaProps = TextareaOptions &
  (
    | { characterLimit?: never; modelValue?: string | undefined; defaultValue?: string | undefined }
    | { characterLimit: number; modelValue: string | undefined; defaultValue?: never }
  );

defineOptions({ inheritAttrs: false });
const Attrs =
  typedAttrs<
    Omit<TextareaHTMLAttributes, keyof TextareaOptions | 'placeholder' | 'value' | 'maxlength'>
  >();
const props = defineProps<TextareaProps>();
const emit = defineEmits<{ 'update:modelValue': [value: string] }>();
defineSlots<{ label?: () => unknown }>();

// DADS keeps an aria-disabled field focusable and read-only rather than natively disabled.
const inert = computed(() => isAriaDisabled(props.ariaDisabled));
const textareaProps = computed(() => ({
  class: cn(styles.textarea, normalizeClass(props.class)),
  disabled: props.disabled,
  readonly: props.readonly || inert.value,
  required: props.required,
  'aria-disabled': props.ariaDisabled,
}));

const textarea = useTemplateRef<HTMLTextAreaElement>('textarea');
defineExpose({ textarea });

const { controlled, text, listeners, serverValue } = useTextModel(textarea, {
  value: () => props.modelValue,
  trim: () => props.modelModifiers?.trim,
  update: (value) => emit('update:modelValue', value),
});
const count = computed(() => textareaLength(text.value));
const lengthError = computed(() =>
  props.characterLimit === undefined
    ? undefined
    : textareaLengthError(props.characterLimit - count.value),
);
const composing = shallowRef(false);

// Custom validity is shared with the consumer: only replace a message the counter set.
let counterError: string | undefined;
watch(
  [textarea, lengthError, () => props.errorText],
  ([node, error]) => {
    if (!node) return;
    // A field barred from validation, as in a disabled fieldset, reports no message to compare.
    const owned =
      counterError !== undefined &&
      (node.willValidate ? node.validationMessage === counterError : node.validity.customError);
    if (owned || (error && !node.validity.customError)) {
      node.setCustomValidity(error ?? '');
      counterError = error;
    }
  },
  { flush: 'post' },
);
</script>

<template>
  <FieldParts
    :id="id"
    :label="label"
    :support-text="supportText"
    :error-text="errorText || lengthError"
    :disabled="disabled || inert"
    :readonly="readonly"
    :required="required"
    :ariaDescribedby="ariaDescribedby"
    :ariaInvalid="ariaInvalid"
  >
    <template v-if="$slots.label" #label><slot name="label" /></template>
    <template #default="control">
      <span :class="styles.root">
        <!-- Text content sets the native reset default without controlling live edits. -->
        <Attrs v-slot="native" v-bind="$attrs">
          <textarea
            ref="textarea"
            v-bind="
              mergeProps(
                native,
                control,
                textareaProps,
                listeners,
                controlled ? serverValue() : {},
                {
                  onCompositionstart: () => (composing = true),
                  onCompositionend: () => (composing = false),
                },
              )
            "
            >{{ controlled ? undefined : defaultValue }}</textarea>
        </Attrs>
        <TextareaCounter
          v-if="characterLimit !== undefined"
          :count="count"
          :limit="characterLimit"
          :composing="composing"
        />
      </span>
    </template>
  </FieldParts>
</template>
