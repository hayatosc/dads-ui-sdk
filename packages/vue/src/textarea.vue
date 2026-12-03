<script setup lang="ts">
import { cn } from '@dads-ui/styles/dads-cn';
import {
  computed,
  getCurrentInstance,
  nextTick,
  normalizeClass,
  shallowRef,
  useTemplateRef,
  watch,
  type TextareaHTMLAttributes,
} from 'vue';
import { isAriaDisabled } from '@dads-ui/core/aria-disabled';
import { textareaLengthError } from '@dads-ui/core/textarea.model';
import { styles } from '@dads-ui/styles/textarea';
import { observeFormReset } from './field-parts.reset';
import FieldParts from './field-parts.vue';
import TextareaCounter from './textarea.counter.vue';
import { typedAttrs } from './typed-attrs';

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

const instance = getCurrentInstance();
function hasModelValue() {
  // Resolved props cannot distinguish omission from a supplied undefined value.
  const rawProps = instance?.vnode.props;
  return rawProps != null && ('modelValue' in rawProps || 'model-value' in rawProps);
}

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

function normalizeTextareaValue(value: string | undefined) {
  return (value ?? '').replace(/\r\n?/g, '\n');
}

const committedValue = shallowRef(normalizeTextareaValue(props.modelValue ?? props.defaultValue));
const composing = shallowRef(false);
const count = computed(() => committedValue.value.length);
const lengthError = computed(() =>
  props.characterLimit === undefined
    ? undefined
    : textareaLengthError(props.characterLimit - count.value),
);

let counterError: string | undefined;
function reconcileValidity() {
  const node = textarea.value;
  if (!node) return;
  // A barred control hides its custom message. Verify ownership once it can validate again.
  if (
    node.validity.customError &&
    (!node.willValidate || node.validationMessage !== counterError)
  ) {
    if (node.willValidate) counterError = undefined;
    return;
  }
  const error = lengthError.value;
  if (error !== (node.validity.customError ? counterError : undefined)) {
    node.setCustomValidity(error ?? '');
  }
  counterError = error;
}

function readCommittedValue(node: HTMLTextAreaElement) {
  committedValue.value = node.value;
  reconcileValidity();
}

function applyModelValue(node: HTMLTextAreaElement, value: string | undefined) {
  const normalized = normalizeTextareaValue(value);
  if (node.value === normalized) return;
  if (value !== undefined && props.modelModifiers?.trim && node.value.trim() === normalized) {
    const root = node.getRootNode();
    if ((root instanceof Document || root instanceof ShadowRoot) && root.activeElement === node) {
      return;
    }
  }
  node.value = normalized;
}

interface EditEcho {
  revision: number;
  value: string;
}

let editRevision = 0;
let pendingEditEcho: EditEcho | undefined;
let resetBaseline: { value: string; modelValue: string } | undefined;

interface PendingReset {
  event: Event;
  revision: number;
  wasDirty: boolean;
  expectedModel: string | undefined;
  editEcho: EditEcho | undefined;
}
const pendingResets = new Map<number, PendingReset>();

function commitEdit(node: HTMLTextAreaElement, event: Event) {
  readCommittedValue(node);
  const value = node.value;
  const echo = { revision: editRevision, value: props.modelModifiers?.trim ? value.trim() : value };
  pendingEditEcho = echo;

  function reconcileEdit() {
    if (pendingEditEcho !== echo) return;
    pendingEditEcho = undefined;
    if (textarea.value !== node || editRevision !== echo.revision || !hasModelValue()) return;
    for (const reset of pendingResets.values()) {
      if (hasCompletedReset(node, reset)) return;
    }
    applyModelValue(node, props.modelValue);
    readCommittedValue(node);
  }

  try {
    emit('update:modelValue', value);
  } finally {
    // Let Vue fallthrough listeners queue prop updates before waiting for the flush.
    queueMicrotask(() => {
      void nextTick(() => {
        // Trusted dispatch can checkpoint microtasks before bubbling reaches the form.
        if (event.eventPhase === Event.NONE) reconcileEdit();
        else window.setTimeout(reconcileEdit, 0);
      });
    });
  }
}

function startComposition() {
  editRevision++;
  composing.value = true;
}

function onInput(event: Event) {
  editRevision++;
  if (composing.value || (event instanceof InputEvent && event.isComposing)) return;
  if (textarea.value) commitEdit(textarea.value, event);
}

function finishComposition(event: Event) {
  if (!composing.value) return;
  composing.value = false;
  if (textarea.value) commitEdit(textarea.value, event);
}

function onChange(event: Event) {
  const node = textarea.value;
  if (!node) return;
  if (
    props.modelModifiers?.trim &&
    (composing.value || !hasModelValue() || node.value !== normalizeTextareaValue(props.modelValue))
  ) {
    const trimmed = node.value.trim();
    if (node.value !== trimmed) node.value = trimmed;
  }
  if (composing.value) finishComposition(event);
  else readCommittedValue(node);
}

watch(
  [textarea, () => props.modelValue, () => props.defaultValue],
  ([node, value], [previousNode, previousValue]) => {
    if (!node || composing.value) return;
    if (node === previousNode ? value !== previousValue : value !== undefined) {
      const acceptedReset =
        resetBaseline?.value === node.value && resetBaseline.modelValue === value;
      const supersededEcho = consumeResetEditEcho(node, value);
      if (!acceptedReset && !supersededEcho) applyModelValue(node, value);
    }
    readCommittedValue(node);
  },
  { flush: 'post' },
);

watch(
  [() => props.characterLimit, () => props.errorText, () => props.disabled, () => props.readonly],
  reconcileValidity,
  { flush: 'post' },
);

// The dirty value flag distinguishes a real reset from late cancellation, even at the same text.
function hasDirtyValue(node: HTMLTextAreaElement) {
  const probe = node.cloneNode(true);
  if (!(probe instanceof HTMLTextAreaElement)) return true;
  probe.defaultValue = node.value === '' ? 'x' : '';
  return probe.value !== probe.defaultValue;
}

function hasCompletedReset(node: HTMLTextAreaElement, reset: PendingReset) {
  return (
    reset.event.eventPhase === Event.NONE &&
    reset.revision === editRevision &&
    (!reset.event.defaultPrevented || reset.wasDirty) &&
    !hasDirtyValue(node)
  );
}

function consumeResetEditEcho(node: HTMLTextAreaElement, value: string | undefined) {
  let superseded = false;
  for (const reset of pendingResets.values()) {
    // The first changed prop can be the echo queued before a reset inside the edit dispatch.
    // Recognize the native action before writing that prop could make the field dirty again.
    if (
      reset.editEcho &&
      reset.editEcho === pendingEditEcho &&
      value === reset.editEcho.value &&
      hasCompletedReset(node, reset)
    ) {
      reset.expectedModel = value;
      superseded = true;
    }
    reset.editEcho = undefined;
  }
  return superseded;
}

async function reconcileReset(node: HTMLTextAreaElement, expectedModel: string | undefined) {
  const revision = ++editRevision;
  composing.value = false;
  readCommittedValue(node);
  if (!hasModelValue()) return;

  const value = node.value;
  const modelValue = props.modelModifiers?.trim ? value.trim() : value;
  if (
    props['onUpdate:modelValue'] !== undefined &&
    props.modelValue === expectedModel &&
    modelValue !== props.modelValue
  ) {
    // An accepted .trim reset keeps the native baseline and its clean value flag.
    const baseline = { value, modelValue };
    resetBaseline = baseline;
    emit('update:modelValue', value);
    await nextTick();
    if (resetBaseline === baseline) resetBaseline = undefined;
  }
  if (textarea.value !== node || editRevision !== revision || node.value !== value) return;
  if (props.modelValue === modelValue) return;
  const authoritative = normalizeTextareaValue(props.modelValue);
  if (authoritative !== value) {
    node.value = authoritative;
    readCommittedValue(node);
  }
}

watch(
  textarea,
  (node, _, onCleanup) => {
    if (!node) return;
    const fieldsets = new MutationObserver(reconcileValidity);
    for (let ancestor = node.parentElement; ancestor; ancestor = ancestor.parentElement) {
      if (ancestor instanceof HTMLFieldSetElement) {
        fieldsets.observe(ancestor, { attributes: true, attributeFilter: ['disabled'] });
      }
    }

    const stopObserving = observeFormReset(node, (event) => {
      const reset: PendingReset = {
        event,
        revision: editRevision,
        wasDirty: hasDirtyValue(node),
        expectedModel: props.modelValue,
        editEcho: pendingEditEcho?.revision === editRevision ? pendingEditEcho : undefined,
      };
      // Reset dispatch precedes the native action and may still be canceled during propagation.
      const timer = window.setTimeout(() => {
        pendingResets.delete(timer);
        if (textarea.value === node && hasCompletedReset(node, reset)) {
          void reconcileReset(node, reset.expectedModel);
        }
      });
      pendingResets.set(timer, reset);
    });
    onCleanup(() => {
      fieldsets.disconnect();
      stopObserving();
      for (const timer of pendingResets.keys()) window.clearTimeout(timer);
      pendingResets.clear();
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
            @input="onInput"
            @compositionstart="startComposition"
            @compositionend="finishComposition"
            @change="onChange"
            v-bind="{ ...native, ...control, ...textareaProps }"
            >{{ defaultValue }}</textarea>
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
