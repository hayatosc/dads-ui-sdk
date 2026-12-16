<script
  setup
  lang="ts"
  generic="T = boolean, const TrueValue = undefined, const FalseValue = undefined, const Value = undefined"
>
import {
  computed,
  nextTick,
  normalizeClass,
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
import { FieldPartsChoice as FieldChoice } from '../field-parts';
import { isFieldInvalid, useFieldGroupAssociation } from '../field-parts';
import { observeFormReset } from '../field-parts';
import { typedAttrs } from '../typed-attrs';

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
  checkboxClasses(props.size, isFieldInvalid(association.value), normalizeClass(props.class)),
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

function reconcileAfterChange(event: Event) {
  const element = event.currentTarget;
  if (!(element instanceof HTMLInputElement) || (!hasModel.value && props.checked === undefined)) {
    return;
  }
  // An owner that declines the change leaves its value unchanged; show it again.
  const reconcile = () => {
    if (input.value !== element) return;
    element.checked = hasModel.value ? modelChecked(props.modelValue) : Boolean(props.checked);
  };
  void nextTick(() => {
    // Trusted events can run microtasks between listeners. Let change finish bubbling first.
    if (event.eventPhase === Event.NONE) reconcile();
    else setTimeout(reconcile, 0);
  });
}

watch(
  [input, hasModel],
  ([element, bound], _previous, onCleanup) => {
    if (!element || !bound) return;
    const stop = observeFormReset(element, (event) => {
      // Reset restores defaultChecked. Read it now: a re-render can move checked before the task.
      const checked = element.defaultChecked;
      // Vue flushes between tasks, so each peer rebases its option on the updated shared model.
      setTimeout(() => {
        if (event.defaultPrevented || input.value !== element) return;
        if (checked !== modelChecked(props.modelValue)) {
          model.value = resetModelValue(props.modelValue, checked);
        }
        void nextTick(() => {
          if (input.value === element) element.checked = modelChecked(props.modelValue);
        });
      });
    });
    onCleanup(stop);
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
