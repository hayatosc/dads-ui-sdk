<script setup lang="ts">
import { cn } from 'cn';
import {
  computed,
  nextTick,
  normalizeClass,
  onBeforeUpdate,
  useTemplateRef,
  watch,
  type InputHTMLAttributes,
} from 'vue';
import { styles } from '@dads-ui/styles/input-text';
import FieldParts from './field-parts.vue';
import { useNativeTextEdit } from './field-parts.text-edit';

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

let capturePendingReset: (() => void) | undefined;
let valueRevision = 0;
const noteEdit = () => {
  valueRevision++;
};
const updateModel = (value: string) => emit('update:modelValue', value);
const hasModelConsumer = (): boolean =>
  controlled.value || props['onUpdate:modelValue'] !== undefined;
const { controlled, vNativeTextEdit } = useNativeTextEdit({
  value: () => props.modelValue,
  trim: () => props.modelModifiers?.trim,
  update(value) {
    // A composition can commit via compositionend or change without another native input event.
    noteEdit();
    updateModel(value);
  },
  beforeReconcile: () => capturePendingReset?.(),
  needsCompositionFallback: hasModelConsumer,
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

const input = useTemplateRef<HTMLInputElement>('input');
defineExpose({ input });

// A reset clears the dirty value flag. Cloning preserves it, so the probe never edits the field.
function hasDirtyValue(element: HTMLInputElement) {
  const probe = element.cloneNode();
  if (!(probe instanceof HTMLInputElement)) return true;
  probe.defaultValue = element.value === '' ? 'x' : '';
  return probe.value !== probe.defaultValue;
}

onBeforeUpdate(() => capturePendingReset?.());

watch(
  [input, hasModelConsumer],
  ([element, bound], _previous, onCleanup) => {
    if (!element || !bound) return;
    // Reset does not cross a shadow boundary; a detached host may later join the document.
    const roots = new Set([element.getRootNode(), element.ownerDocument]);

    const onReset = (event: Event) => {
      const form = element.form;
      if (
        !form ||
        event.target !== form ||
        !event.isTrusted ||
        event.currentTarget !== form.getRootNode()
      ) {
        return;
      }
      capturePendingReset?.();
      let revision = valueRevision;
      const wasDirty = hasDirtyValue(element);
      const previousModel = props.modelValue;
      const stillCurrent = () => input.value === element && valueRevision === revision;
      let resetValue: string | undefined;
      const captureReset = () => {
        if (capturePendingReset !== captureReset || event.eventPhase !== Event.NONE) return;
        capturePendingReset = undefined;
        if (!stillCurrent() || hasDirtyValue(element)) return;
        // A late preventDefault cannot undo the browser clearing the dirty flag.
        if (!event.defaultPrevented || wasDirty) {
          resetValue = element.value;
          revision = ++valueRevision;
        }
      };
      capturePendingReset = captureReset;

      // Capture before Vue writes back the old model. For a trusted click, this microtask
      // may be during dispatch; the task can then read after the default action.
      queueMicrotask(captureReset);
      setTimeout(async () => {
        captureReset();
        if (resetValue === undefined || !stillCurrent()) return;
        if (
          props['onUpdate:modelValue'] !== undefined &&
          props.modelValue === previousModel &&
          resetValue !== props.modelValue
        ) {
          updateModel(resetValue);
          await nextTick();
        }
        // Honor the parent's accepted, transformed, or unchanged value after Vue flushes.
        const current = props.modelValue ?? '';
        if (
          controlled.value &&
          stillCurrent() &&
          element.value === resetValue &&
          resetValue !== current
        ) {
          element.value = current;
        }
      }, 0);
    };

    for (const target of roots) target.addEventListener('reset', onReset, true);
    element.addEventListener('input', noteEdit, true);
    element.addEventListener('compositionstart', noteEdit, true);
    onCleanup(() => {
      noteEdit();
      capturePendingReset = undefined;
      for (const target of roots) target.removeEventListener('reset', onReset, true);
      element.removeEventListener('input', noteEdit, true);
      element.removeEventListener('compositionstart', noteEdit, true);
    });
  },
  { flush: 'post' },
);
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
