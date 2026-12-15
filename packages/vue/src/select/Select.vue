<script setup lang="ts" generic="Value extends string | number = string">
import { cn } from '@dads-ui/styles/dads-cn';
import {
  cloneVNode,
  computed,
  Fragment,
  isVNode,
  mergeProps,
  nextTick,
  normalizeClass,
  getCurrentInstance,
  inject,
  onMounted,
  onUpdated,
  ssrContextKey,
  onBeforeUnmount,
  onBeforeUpdate,
  shallowRef,
  useTemplateRef,
  type SelectHTMLAttributes,
  type VNode,
  type VNodeArrayChildren,
} from 'vue';
import { isAriaDisabled } from '@dads-ui/core/aria-disabled';
import { selectStyles } from '@dads-ui/styles/select';
import { FieldParts } from '../field-parts';
import { FieldPartsChevron as FieldChevron } from '../field-parts';
import { observeFormReset, setSelectDefaultValue } from '../field-parts';
import { typedAttrs } from '../typed-attrs';

interface SelectProps {
  label: string;
  supportText?: string | undefined;
  errorText?: string | undefined;
  modelValue?: Value | undefined;
  modelModifiers?: { number?: boolean } | undefined;
  'onUpdate:modelValue'?: ((value: Value) => void) | undefined;
  defaultValue?: Value | undefined;
  blockSize?: 'sm' | 'md' | 'lg';
  id?: string | undefined;
  class?: SelectHTMLAttributes['class'];
  disabled?: boolean | undefined;
  required?: boolean | undefined;
  ariaDisabled?: SelectHTMLAttributes['aria-disabled'];
  ariaDescribedby?: SelectHTMLAttributes['aria-describedby'];
  ariaInvalid?: SelectHTMLAttributes['aria-invalid'];
}

defineOptions({ inheritAttrs: false });
const Attrs =
  typedAttrs<Omit<SelectHTMLAttributes, keyof SelectProps | 'multiple' | 'size' | 'value'>>();
const props = withDefaults(defineProps<SelectProps>(), { blockSize: 'lg' });
const emit = defineEmits<{ 'update:modelValue': [value: Value] }>();
const slots = defineSlots<{ default?: () => VNodeArrayChildren; label?: () => unknown }>();

// Controlled only when modelValue itself is passed (v-model passes it even while undefined);
// a listener alone just observes the browser's own selection.
// The raw vnode props are not reactive, so read them again before each update.
const instance = getCurrentInstance();
const isControlled = () => {
  const raw = instance?.vnode.props;
  return raw != null && ('modelValue' in raw || 'model-value' in raw);
};
const controlled = shallowRef(isControlled());
onBeforeUpdate(() => (controlled.value = isControlled()));
const selected = computed(() => {
  if (controlled.value) return String(props.modelValue ?? '');
  return props.defaultValue === undefined ? undefined : String(props.defaultValue);
});

function optionValue(option: VNode) {
  const value: unknown = option.props?.['value'];
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  // Like the browser, an option without a value submits its collapsed text.
  const text = typeof option.children === 'string' ? option.children : '';
  return text.replace(/[\t\n\f\r ]+/g, ' ').trim();
}

// Server HTML marks the chosen option. On the client a patched `selected` would also move the
// option's default, which form reset returns to, so the client sets `.selected` instead.
function markSelected(children: VNodeArrayChildren | undefined): VNodeArrayChildren {
  return (children ?? []).map((child) => {
    if (Array.isArray(child)) return markSelected(child);
    if (!isVNode(child)) return child;
    if (child.type === 'option') {
      return cloneVNode(child, { selected: optionValue(child) === selected.value });
    }
    if ((child.type === 'optgroup' || child.type === Fragment) && Array.isArray(child.children)) {
      const group = cloneVNode(child);
      group.children = markSelected(child.children);
      return group;
    }
    return child;
  });
}

const options = () => {
  const children = slots.default?.();
  return server && selected.value !== undefined ? markSelected(children) : children;
};

const server = inject(ssrContextKey, null) !== null;
const select = useTemplateRef<HTMLSelectElement>('select');
defineExpose({ select });

function optionModelValue(option: HTMLOptionElement): Value {
  // Vue keeps a bound :value on the element; Vue's emit applies the .number modifier.
  const bound: unknown = '_value' in option ? option._value : undefined;
  return (typeof bound === 'string' || typeof bound === 'number' ? bound : option.value) as Value;
}

// Compares as v-model does: .number reads "02" as 2.
function matchesModel(option: HTMLOptionElement) {
  const value = optionModelValue(option);
  // An empty model selects the empty prompt, as the docs promise.
  if (props.modelValue === undefined || props.modelValue === null) return String(value) === '';
  if (props.modelModifiers?.number) {
    const number = Number.parseFloat(String(value));
    return (Number.isNaN(number) ? value : number) === props.modelValue;
  }
  return String(value) === String(props.modelValue ?? '');
}

function syncToModel() {
  const field = select.value;
  if (!field || !controlled.value) return;
  const option = Array.from(field.options).find(matchesModel);
  // Like native v-model, a model no option matches selects nothing rather than a stale choice.
  if (option) option.selected = true;
  else field.selectedIndex = -1;
}

function onChange(event: Event) {
  const option = select.value?.selectedOptions[0];
  if (!option || event.target !== select.value) return;
  emit('update:modelValue', optionModelValue(option));
  // A parent that declines the change does not rerender, so restore its value.
  void nextTick(syncToModel);
}

// Options can arrive after mount, so the default applies once its option exists.
let defaultApplied = false;
function applyDefault() {
  const field = select.value;
  const initial = props.defaultValue ?? (controlled.value ? props.modelValue : undefined);
  if (!field || defaultApplied || initial === undefined) return;
  defaultApplied = setSelectDefaultValue(field, initial);
}

let stopReset: (() => void) | undefined;
let stopOptions: (() => void) | undefined;
onMounted(() => {
  const field = select.value;
  if (!field) return;
  applyDefault();
  syncToModel();
  // The slot renders inside its own component, whose updates do not run this one's onUpdated.
  const options = new MutationObserver(() => {
    applyDefault();
    syncToModel();
  });
  options.observe(field, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['value'],
  });
  stopOptions = () => options.disconnect();
  stopReset = observeFormReset(field, (event) => {
    // The browser restores the default option after the reset event's listeners run.
    setTimeout(() => {
      if (event.defaultPrevented) return;
      const option = field.selectedOptions[0];
      if (!option) return;
      if (controlled.value && matchesModel(option)) return;
      emit('update:modelValue', optionModelValue(option));
      // An owner that declines the reset does not rerender, so restore its value.
      void nextTick(syncToModel);
    }, 0);
  });
});
onBeforeUnmount(() => {
  stopReset?.();
  stopOptions?.();
});
// Options can arrive or change with the slot, so select the model's option after every render.
onUpdated(() => {
  applyDefault();
  syncToModel();
});

// DADS keeps an aria-disabled select focusable, so only cancel what would change or open it.
const inert = computed(() => isAriaDisabled(props.ariaDisabled));
function preventSelection(event: Event) {
  if (event instanceof KeyboardEvent && (event.key === 'Tab' || event.key === 'Escape')) return;
  event.preventDefault();
}

const selectProps = computed(() => ({
  class: cn(selectStyles.select, normalizeClass(props.class)),
  'data-size': props.blockSize,
  disabled: props.disabled,
  required: props.required,
  'aria-disabled': props.ariaDisabled,
  onChange,
  ...(inert.value && {
    onKeydownCapture: preventSelection,
    onMousedownCapture: preventSelection,
  }),
}));
</script>

<template>
  <FieldParts
    :id="id"
    :label="label"
    :support-text="supportText"
    :error-text="errorText"
    :disabled="disabled || inert"
    :required="required"
    :ariaDescribedby="ariaDescribedby"
    :ariaInvalid="ariaInvalid"
  >
    <template v-if="$slots.label" #label><slot name="label" /></template>
    <template #default="control">
      <span :class="selectStyles.root">
        <span :class="selectStyles.control">
          <Attrs v-slot="native" v-bind="$attrs">
            <select ref="select" v-bind="mergeProps(native, control, selectProps)">
              <component :is="options" />
            </select>
          </Attrs>
          <FieldChevron :class="selectStyles.chevron" />
        </span>
      </span>
    </template>
  </FieldParts>
</template>
