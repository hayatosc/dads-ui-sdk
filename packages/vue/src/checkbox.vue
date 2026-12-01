<script lang="ts">
import { nextTick } from 'vue';

export { default as CheckboxGroup } from './field-parts.group.vue';

type ApplyCheckboxReset = () => void | Promise<void>;
type PrepareCheckboxReset = () => ApplyCheckboxReset | undefined;
let pendingCheckboxResets: PrepareCheckboxReset[] | undefined;

function queueCheckboxReset(prepare: PrepareCheckboxReset) {
  if (pendingCheckboxResets) {
    pendingCheckboxResets.push(prepare);
    return;
  }
  const batch = [prepare];
  pendingCheckboxResets = batch;
  setTimeout(async () => {
    await nextTick();
    pendingCheckboxResets = undefined;
    // Prepare across form owners before any update can re-render shared-model peers.
    const prepared = batch.map((field) => field());
    for (const apply of prepared) {
      const flush = apply?.();
      if (flush) await flush;
    }
  }, 0);
}
</script>

<script
  setup
  lang="ts"
  generic="T = boolean, const TrueValue = undefined, const FalseValue = undefined, const Value = undefined"
>
import {
  computed,
  normalizeClass,
  onBeforeUpdate,
  toRaw,
  useAttrs,
  useTemplateRef,
  watch,
  watchPostEffect,
  type InputHTMLAttributes,
} from 'vue';
import { isAriaDisabled } from '@dads-ui/core/aria-disabled';
import { isSet, looseEqual, looseIndexOf } from '@vue/shared';
import { checkboxClasses } from '@dads-ui/styles/checkbox';
import FieldChoice from './field-parts.choice.vue';
import { useFieldGroupAssociation } from './field-parts.context';
import { observeFormReset } from './field-parts.reset';
import { typedAttrs } from './typed-attrs';

type WithDefault<T, Default> = T extends undefined ? Default : T;
type ArrayItem<T> = T extends readonly (infer Item)[] ? Item : T;
// Vue replaces collections and concatenates the option when adding to an array.
type CheckboxModelUpdate<T> = T extends readonly (infer Item)[]
  ? (Item | ArrayItem<WithDefault<Value, 'on'>>)[]
  : T extends ReadonlySet<infer Item>
    ? Set<Item | WithDefault<Value, 'on'>>
    : WithDefault<TrueValue, true> | WithDefault<FalseValue, false>;

interface CheckboxProps {
  label: string;
  size?: Parameters<typeof checkboxClasses>[0];
  defaultChecked?: boolean;
  checked?: boolean | undefined;
  indeterminate?: boolean;
  modelValue?: T;
  'onUpdate:modelValue'?: ((value: CheckboxModelUpdate<NoInfer<T>>) => void) | undefined;
  trueValue?: TrueValue;
  falseValue?: FalseValue;
  value?: Value;
  class?: InputHTMLAttributes['class'];
  ariaDescribedby?: InputHTMLAttributes['aria-describedby'];
  ariaInvalid?: InputHTMLAttributes['aria-invalid'];
}

defineOptions({ inheritAttrs: false });
// A native input's `value: any` would also erase the Value inferred from the value prop.
const Attrs = typedAttrs<Omit<InputHTMLAttributes, keyof CheckboxProps | 'type'>>();
const props = withDefaults(defineProps<CheckboxProps>(), { size: 'sm', checked: undefined });
const emit = defineEmits<{ 'update:modelValue': [value: CheckboxModelUpdate<NoInfer<T>>] }>();
defineSlots<{ label?: () => unknown }>();

const attrs = useAttrs();
const isInert = () => isAriaDisabled(attrs['aria-disabled']);
// DADS keeps an aria-disabled choice focusable, so cancel the toggle instead.
function preventChoice(event: MouseEvent) {
  event.preventDefault();
  event.stopImmediatePropagation();
}

const association = useFieldGroupAssociation(() => ({
  'aria-describedby': props.ariaDescribedby,
  'aria-invalid': props.ariaInvalid,
}));
const classes = computed(() =>
  checkboxClasses(
    props.size,
    String(association.value['aria-invalid']) === 'true',
    normalizeClass(props.class),
  ),
);

// An initially undefined v-model is still bound when the parent listens for updates.
const hasModel = computed(
  () => props.modelValue !== undefined || props['onUpdate:modelValue'] !== undefined,
);
const model = computed({
  get: () => props.modelValue,
  set: (value: CheckboxModelUpdate<T>) => emit('update:modelValue', value),
});
const modelValues = computed(() => ({
  'true-value': props.trueValue === undefined ? true : props.trueValue,
  'false-value': props.falseValue === undefined ? false : props.falseValue,
}));
const optionValue = computed(() => (props.value === undefined ? 'on' : props.value));
const input = useTemplateRef<HTMLInputElement>('input');

function modelChecked(value: unknown) {
  if (Array.isArray(value)) return looseIndexOf(value, optionValue.value) !== -1;
  if (isSet(value)) return value.has(optionValue.value);
  return looseEqual(value, modelValues.value['true-value']);
}

function resetModelValue(value: T | undefined, checked: boolean): CheckboxModelUpdate<T>;
function resetModelValue(value: unknown, checked: boolean): unknown {
  const option = optionValue.value;
  if (Array.isArray(value)) {
    if (checked) return value.concat(option);
    return value.filter((item) => !looseEqual(item, option));
  }
  if (isSet(value)) {
    // Vue's deep Set iterator wraps keys; copy the stored identities instead.
    const source = toRaw(value);
    const next = new Set<unknown>(source);
    if (checked) next.add(option);
    // Vue's proxied Set membership tries the supplied key before its raw key.
    else if (!next.delete(option) && source !== value) next.delete(toRaw(option));
    return next;
  }
  return modelValues.value[checked ? 'true-value' : 'false-value'];
}

// The browser clears the dirty checkedness flag on reset; cloning preserves it.
function hasDirtyCheckedness(element: HTMLInputElement) {
  const probe = element.cloneNode();
  if (!(probe instanceof HTMLInputElement)) return true;
  probe.defaultChecked = !probe.checked;
  return probe.checked !== probe.defaultChecked;
}

function reconcileAfterChange(event: Event) {
  const element = event.currentTarget;
  if (!(element instanceof HTMLInputElement) || (!hasModel.value && props.checked === undefined)) {
    return;
  }
  const reconcile = () => {
    if (input.value !== element) return;
    const checked = hasModel.value ? modelChecked(props.modelValue) : props.checked;
    // Leave a newer native reset to the reset path, which owns clean checkedness.
    if (checked !== undefined && element.checked !== checked && hasDirtyCheckedness(element)) {
      element.checked = checked;
    }
  };
  void nextTick(() => {
    // Trusted events can run microtasks between listeners. Let change finish bubbling first.
    if (event.eventPhase === Event.NONE) reconcile();
    else setTimeout(reconcile, 0);
  });
}

let capturePendingReset: (() => void) | undefined;
onBeforeUpdate(() => capturePendingReset?.());

watch(
  [input, hasModel],
  ([element, bound], _previous, onCleanup) => {
    if (!element || !bound) return;
    let revision = 0;
    const noteEdit = () => {
      revision++;
    };
    const stop = observeFormReset(element, (event) => {
      capturePendingReset?.();
      const owner = element.form;
      const previousModel = props.modelValue;
      const previousModelChecked = modelChecked(previousModel);
      const previousOption = optionValue.value;
      const previousValues = modelValues.value;
      const wasDirty = hasDirtyCheckedness(element);
      let capturedRevision = revision;
      let resetChecked: boolean | undefined;
      const isCurrent = () => input.value === element && capturedRevision === revision;
      const captureReset = () => {
        if (capturePendingReset !== captureReset || event.eventPhase !== Event.NONE) return;
        capturePendingReset = undefined;
        if (!isCurrent() || hasDirtyCheckedness(element)) return;
        if (!event.defaultPrevented || wasDirty) {
          resetChecked = element.checked;
          capturedRevision = ++revision;
        }
      };
      capturePendingReset = captureReset;
      queueMicrotask(captureReset);
      const canApplyReset = (currentModel: T | undefined) => {
        if (element.form !== owner || props['onUpdate:modelValue'] === undefined) return false;
        if (Array.isArray(previousModel)) {
          return Array.isArray(currentModel) && looseEqual(previousOption, optionValue.value);
        }
        if (isSet(previousModel)) {
          const currentOption = optionValue.value;
          // SameValueZero also equates signed zeros, unlike Object.is alone.
          return (
            isSet(currentModel) &&
            (previousOption === currentOption || Object.is(previousOption, currentOption))
          );
        }
        return Object.is(previousModel, currentModel) && previousValues === modelValues.value;
      };
      const restoreCheckedness = () => {
        if (!isCurrent()) return;
        const modelState = modelChecked(props.modelValue);
        if (element.checked !== modelState) element.checked = modelState;
      };
      queueCheckboxReset(() => {
        captureReset();
        const checked = resetChecked;
        if (checked === undefined || !isCurrent()) return;
        const preparedModel = props.modelValue;
        // A native no-op cannot become a write because another update changed its model.
        const needsUpdate =
          checked !== previousModelChecked &&
          Object.is(previousModel, preparedModel) &&
          previousModelChecked === modelChecked(preparedModel) &&
          canApplyReset(preparedModel);
        return () => {
          if (!isCurrent()) return;
          const currentModel = props.modelValue;
          if (
            needsUpdate &&
            canApplyReset(currentModel) &&
            checked !== modelChecked(currentModel)
          ) {
            // Rebase the eligible change on the current collection after each Vue flush.
            model.value = resetModelValue(currentModel, checked);
            return nextTick(restoreCheckedness);
          }
          restoreCheckedness();
        };
      });
    });
    element.addEventListener('input', noteEdit, true);
    element.addEventListener('change', noteEdit, true);
    onCleanup(() => {
      noteEdit();
      capturePendingReset = undefined;
      element.removeEventListener('input', noteEdit, true);
      element.removeEventListener('change', noteEdit, true);
      stop();
    });
  },
  { flush: 'post' },
);

// Vue's checked binding also patches the checked attribute, which owns the reset default.
watchPostEffect(() => {
  if (!hasModel.value && input.value && props.checked !== undefined) {
    input.value.checked = props.checked;
  }
});
defineExpose({ input });
</script>

<template>
  <FieldChoice :label="label" :size="size" :classes="classes">
    <template v-if="$slots.label" #label><slot name="label" /></template>
    <Attrs v-slot="native" v-bind="$attrs">
      <input
        v-if="hasModel"
        ref="input"
        @change.capture="reconcileAfterChange"
        v-bind="{
          ...native,
          ...association,
          ...modelValues,
          ...(isInert() && { onClickCapture: preventChoice }),
        }"
        :value="optionValue"
        type="checkbox"
        v-model="model"
        :class="classes.input"
        :indeterminate.prop="indeterminate"
      />
      <input
        v-else
        ref="input"
        @change.capture="reconcileAfterChange"
        v-bind="{
          ...native,
          ...association,
          ...(value !== undefined && { value }),
          ...(isInert() && { onClickCapture: preventChoice }),
        }"
        type="checkbox"
        :class="classes.input"
        :checked.attr="defaultChecked || undefined"
        :indeterminate.prop="indeterminate"
      />
    </Attrs>
  </FieldChoice>
</template>
