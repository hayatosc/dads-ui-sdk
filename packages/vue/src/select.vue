<script lang="ts">
export { selectStyles } from '@dads-ui/styles/select';
</script>

<script setup lang="ts" generic="Value extends string | number = string">
import { cn } from '@dads-ui/styles/dads-cn';
import {
  cloneVNode,
  Comment,
  computed,
  createVNode,
  defineComponent,
  Fragment,
  getCurrentInstance,
  h,
  inject,
  isVNode,
  nextTick,
  normalizeClass,
  renderSlot,
  ssrContextKey,
  Text,
  useSlots,
  useTemplateRef,
  vModelSelect,
  watch,
  type FunctionalComponent,
  type PropType,
  type SelectHTMLAttributes,
  type VNode,
  type VNodeArrayChildren,
} from 'vue';
import { isAriaDisabled } from '@dads-ui/core/aria-disabled';
import { selectStyles } from '@dads-ui/styles/select';
import FieldParts from './field-parts.vue';
import FieldChevron from './field-parts.chevron.vue';
import { observeResetFromRoots, setSelectDefaultValue } from './field-parts.reset';
import { typedAttrs } from './typed-attrs';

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
defineSlots<{ default?: () => unknown; label?: () => unknown }>();

const instance = getCurrentInstance();
function hasModelValue() {
  // Resolved props cannot distinguish an omitted prop from an explicitly bound undefined.
  const rawProps = instance?.vnode.props;
  return rawProps != null && ('modelValue' in rawProps || 'model-value' in rawProps);
}

const server = inject(ssrContextKey, null) !== null;
const slots = useSlots();

function initialValue() {
  return hasModelValue() ? (props.modelValue ?? '') : props.defaultValue;
}

function* nativeOptions(children: VNodeArrayChildren): Generator<VNode> {
  for (const child of children) {
    if (Array.isArray(child)) yield* nativeOptions(child);
    else if (isVNode(child)) {
      if (child.type === 'option') yield child;
      else if (
        (child.type === 'optgroup' || child.type === Fragment) &&
        Array.isArray(child.children)
      ) {
        yield* nativeOptions(child.children);
      }
    }
  }
}

function optionText(node: unknown): string | undefined {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (node == null || typeof node === 'boolean') return '';
  if (Array.isArray(node)) {
    let text = '';
    for (const child of node) {
      const part = optionText(child);
      if (part === undefined) return undefined;
      text += part;
    }
    return text;
  }
  if (!isVNode(node)) return undefined;
  if (node.type === Comment || node.type === 'script') return '';
  if (node.type !== Fragment && node.type !== Text && typeof node.type !== 'string')
    return undefined;
  if (node.props?.innerHTML != null) return undefined;
  return optionText(node.props?.textContent ?? node.children);
}

function serverOptionValue(option: VNode) {
  const bound: unknown = option.props?.value ?? option.props?.['^value'];
  if (typeof bound === 'string' || typeof bound === 'number' || typeof bound === 'boolean') {
    return String(bound);
  }
  if (bound != null || option.props?.['.value'] != null) return undefined;
  // Native options without a value collapse and strip ASCII whitespace in their text.
  return optionText(option)
    ?.replace(/[\t\n\f\r ]+/g, ' ')
    .replace(/^ | $/g, '');
}

function mapNativeOptions(
  children: VNodeArrayChildren,
  map: (option: VNode) => VNode,
): VNodeArrayChildren {
  return children.map((child) => {
    if (Array.isArray(child)) return mapNativeOptions(child, map);
    if (!isVNode(child)) return child;
    if (child.type === 'option') return map(child);
    if ((child.type === Fragment || child.type === 'optgroup') && Array.isArray(child.children)) {
      return createVNode(child, null, mapNativeOptions(child.children, map));
    }
    return child;
  });
}

const selectedKeys = ['selected', '^selected', '.selected'] as const;
type SelectedKey = (typeof selectedKeys)[number];

function matchingOptions(children: VNodeArrayChildren, value: string) {
  return new Set(
    Array.from(nativeOptions(children)).filter((option) => serverOptionValue(option) === value),
  );
}

function selectionOverrides(option: VNode, selected: boolean) {
  return selectedKeys.flatMap((key) => {
    if (!option.props || !(key in option.props)) return [];
    const authored: unknown = option.props[key];
    // A forced attribute binding applies any non-null value as a present attribute.
    const present = key === '^selected' ? authored != null : authored === '' || Boolean(authored);
    return present === selected
      ? []
      : [{ key, authored, initial: key === '^selected' && !selected ? null : selected }];
  });
}

const HydratedOption = defineComponent({
  props: {
    option: { type: Object as PropType<VNode>, required: true },
    initialSelected: { type: Boolean, default: undefined },
  },
  setup(props) {
    let overrides =
      props.initialSelected === undefined
        ? []
        : selectionOverrides(props.option, props.initialSelected);
    return () => {
      const { option } = props;
      if (!overrides.length) return option;
      const attributes: Partial<Record<SelectedKey, boolean | null>> = {};
      const skippedWrites: typeof overrides = [];
      overrides = overrides.filter((override) => {
        const { key, authored, initial } = override;
        if (option.props && key in option.props && Object.is(option.props[key], authored)) {
          attributes[key] = initial;
          return true;
        }
        // A genuine binding change can equal the hydrated value. Vue would skip that patch.
        if (option.props && key in option.props && option.props[key] === initial)
          skippedWrites.push(override);
        return false;
      });
      return cloneVNode(option, {
        ...attributes,
        ...(skippedWrites.length && {
          onVnodeBeforeUpdate({ el }: VNode) {
            if (!(el instanceof HTMLOptionElement)) return;
            for (const { key, initial } of skippedWrites) {
              // Vue mirrors selected and .selected to the attribute; .attr only writes it.
              if (key !== '^selected') el.selected = initial === true;
              if (initial) el.setAttribute('selected', key === '^selected' ? String(initial) : '');
              else el.removeAttribute('selected');
            }
          },
        }),
      });
    };
  },
});

const plainSelectProps = ['id', 'name', 'disabled', 'required', 'form', 'autocomplete', 'tabindex'];
const plainOptionProps = ['value', 'label'];
const plainOptgroupProps = ['label'];

function hasOnlySelectionNeutralProps(vnode: VNode, nativeProps: readonly string[]) {
  // Vue hydrates inherited enumerable props too; only inspect their keys here.
  for (const key in vnode.props) {
    if (
      key === 'key' ||
      key === 'ref' ||
      key === 'ref_key' ||
      key === 'ref_for' ||
      key === 'class' ||
      key === 'style' ||
      key === 'title' ||
      key.startsWith('aria-') ||
      key.startsWith('data-') ||
      /^on[^a-z]/.test(key) ||
      nativeProps.includes(key)
    ) {
      continue;
    }
    return false;
  }
  return true;
}

function hasOnlyPlainOptions(children: unknown): boolean {
  if (!Array.isArray(children)) return false;
  return children.every((child: unknown) => {
    if (Array.isArray(child)) return hasOnlyPlainOptions(child);
    if (!isVNode(child)) return false;
    if (child.type === Text || child.type === Comment) return true;
    if (child.type === 'option') {
      const textOnly =
        typeof child.children === 'string' ||
        (Array.isArray(child.children) &&
          child.children.every(
            (node) => isVNode(node) && (node.type === Text || node.type === Comment),
          ));
      return textOnly && hasOnlySelectionNeutralProps(child, plainOptionProps);
    }
    return (
      (child.type === Fragment ||
        (child.type === 'optgroup' && hasOnlySelectionNeutralProps(child, plainOptgroupProps))) &&
      hasOnlyPlainOptions(child.children)
    );
  });
}

let hasHydratedOptionOverrides = false;
// Accept the rendered slot so reactive option changes also update the select's directive.
const SelectOptions: FunctionalComponent<{ outlet: VNode }> = ({ outlet }) => {
  const options = outlet.children;
  if (hydrationSelection?.plainOptions && !hasOnlyPlainOptions(options)) {
    hydrationSelection.plainOptions = undefined;
  }
  if (!Array.isArray(options)) return outlet;
  let children = options;
  if (server) {
    // Match React SSR: mark every exact match and let the single select choose the last.
    const matches = matchingOptions(options, String(initialValue()));
    if (matches.size) {
      children = mapNativeOptions(options, (option) => {
        const selected = matches.has(option);
        return selected || selectedKeys.some((key) => option.props && key in option.props)
          ? cloneVNode(option, { selected, '^selected': null })
          : option;
      });
    }
  } else {
    const matches =
      hydrationSelection && matchingOptions(options, hydrationSelection.initial.value);
    if (matches?.size) {
      hasHydratedOptionOverrides = Array.from(nativeOptions(options)).some(
        (option) => selectionOverrides(option, matches.has(option)).length,
      );
    }
    if (hasHydratedOptionOverrides) {
      // Vue owns option identity: a newly keyed option starts without a hydration baseline.
      children = mapNativeOptions(options, (option) =>
        h(HydratedOption, {
          ...(option.key != null && { key: option.key }),
          option,
          ...(matches && { initialSelected: matches.has(option) }),
        }),
      );
    }
  }
  // Keep the slot's branch key and scope even when its option children change.
  return children === options ? outlet : createVNode(outlet, null, children);
};
SelectOptions.props = ['outlet'];

const pendingResetCaptures = new Set<() => void>();
function capturePendingResets() {
  for (const capture of pendingResetCaptures) capture();
}

interface ModelOption {
  option: HTMLOptionElement;
  modelValue: string | number | undefined;
}

let modelOption: ModelOption | undefined;
let fallbackOption: HTMLOptionElement | undefined;
let pendingEdit: { candidates: ModelOption[] } | undefined;
let hydrationSelection:
  | {
      initial: HTMLOptionElement;
      live: HTMLOptionElement | undefined;
      plainOptions: HTMLOptionElement[] | undefined;
    }
  | undefined;
let resetRevision = 0;

// Reuse Vue's change handler (including bound numeric options) in both modes,
// but only synchronize selection from Vue when the caller supplied a model.
const vSelectModel: typeof vModelSelect = {
  ...vModelSelect,
  created(...args) {
    const [field, , vnode] = args;
    // Children are already present during hydration, but not on a client-only mount.
    if (field.options.length) {
      const value = initialValue();
      const options = Array.from(field.options);
      const initial = options.findLast((option) => option.defaultSelected);
      const live = field.selectedOptions[0];
      if (value !== undefined && initial?.value === String(value)) {
        hydrationSelection = {
          initial,
          live,
          plainOptions: hasOnlySelectionNeutralProps(vnode, plainSelectProps) ? options : undefined,
        };
      }
    }
    // Register before Vue patches fallthrough listeners, including @input.capture.
    field.addEventListener('input', noteEdit, true);
    field.addEventListener('change', noteEdit, true);
    vModelSelect.created?.(...args);
  },
  mounted(...args) {
    const [field] = args;
    const hydration = hydrationSelection;
    hydrationSelection = undefined;
    if (
      hydration &&
      field.options[hydration.initial.index] === hydration.initial &&
      (!hydration.live || field.options[hydration.live.index] === hydration.live)
    ) {
      // Keep the browser's exact server choice or an unsent edit, retaining its reset defaults.
      if (hasModelValue())
        modelOption = { option: hydration.initial, modelValue: props.modelValue };
      const { plainOptions } = hydration;
      // With only adopted native options and neutral props, Vue has no selection write
      // to undo. Keep the live DOM state, including any synchronous caller write.
      if (
        !plainOptions ||
        plainOptions.length !== field.options.length ||
        plainOptions.some((option, index) => field.options[index] !== option)
      ) {
        const index = hydration.live?.index ?? -1;
        if (field.selectedIndex !== index) field.selectedIndex = index;
      }
      return;
    }
    if (hasModelValue()) {
      const previousOption = field.selectedOptions[0];
      vModelSelect.mounted?.(...args);
      rememberModelSelection(field, previousOption);
    } else if (props.defaultValue !== undefined) setSelectDefaultValue(field, props.defaultValue);
  },
  beforeUpdate(...args) {
    capturePendingResets();
    vModelSelect.beforeUpdate?.(...args);
  },
  updated(...args) {
    if (!hasModelValue()) {
      modelOption = undefined;
      fallbackOption = undefined;
      pendingEdit = undefined;
      return;
    }
    const [field] = args;
    // A trusted input or change can flush Vue's update between native listeners.
    if (pendingEdit || restoreModelOption(field)) return;
    const previousOption = field.selectedOptions[0];
    vModelSelect.updated?.(...args);
    rememberModelSelection(field, previousOption);
  },
  beforeUnmount(field) {
    pendingEdit = undefined;
    field.removeEventListener('input', noteEdit, true);
    field.removeEventListener('change', noteEdit, true);
  },
};

function updateModelFromChange(value: Value | undefined) {
  if (value === undefined) return;
  const option = select.value?.selectedOptions[0];
  const modelValue = normalizeModelValue(value);
  // A candidate can replace the remembered option only if the model takes a new value.
  if (pendingEdit && option && !Object.is(props.modelValue, modelValue)) {
    pendingEdit.candidates.push({ option, modelValue });
  }
  // Vue applies the component's modelModifiers when the event is emitted.
  emit('update:modelValue', value);
}

// DADS keeps an aria-disabled select focusable, so only cancel what would change or open it.
const inert = computed(() => isAriaDisabled(props.ariaDisabled));
function preventSelection(event: Event) {
  if (event instanceof KeyboardEvent && (event.key === 'Tab' || event.key === 'Escape')) return;
  event.preventDefault();
}

const selectProps = computed(() => ({
  'onUpdate:modelValue': updateModelFromChange,
  class: cn(selectStyles.select, normalizeClass(props.class)),
  'data-size': props.blockSize,
  disabled: props.disabled,
  required: props.required,
  'aria-disabled': props.ariaDisabled,
  ...(inert.value && {
    onKeydownCapture: preventSelection,
    onMousedownCapture: preventSelection,
  }),
}));

const select = useTemplateRef<HTMLSelectElement>('select');
defineExpose({ select });

function getOptionValue(option: HTMLOptionElement | undefined): Value | undefined {
  if (!option) return undefined;
  // Vue keeps bound values on the option separately from the native submission string.
  const boundValue = '_value' in option ? option._value : undefined;
  // Like vModelSelect's change path, this relies on the caller's option slot matching Value.
  return (
    typeof boundValue === 'number' || typeof boundValue === 'string' ? boundValue : option.value
  ) as Value;
}

function normalizeModelValue(value: Value | undefined) {
  if (value === undefined || !props.modelModifiers?.number) return value;
  // Match Vue's loose numeric conversion for component model emits.
  const number = Number.parseFloat(String(value));
  return Number.isNaN(number) ? value : number;
}

function rememberModelSelection(
  field: HTMLSelectElement,
  previousOption: HTMLOptionElement | undefined,
) {
  const option = field.selectedOptions[0];
  modelOption = option ? { option, modelValue: props.modelValue } : undefined;
  fallbackOption = undefined;
  if (option || props.modelValue === undefined) return;

  // React tries the first option not itself disabled, or leaves the selection alone.
  // Keep that DOM-only fallback separate from an option accepted by the Vue model.
  fallbackOption =
    Array.from(field.options).find((candidate) => !candidate.disabled) ?? previousOption;
  if (fallbackOption) fallbackOption.selected = true;
}

function matchesModelOption(field: HTMLSelectElement, { option, modelValue }: ModelOption) {
  if (!Object.is(props.modelValue, modelValue) || field.options[option.index] !== option) {
    return false;
  }
  const value = getOptionValue(option);
  const model = modelValue ?? '';
  return String(value) === String(model) || Object.is(normalizeModelValue(value), model);
}

function findAcceptedEditOption(field: HTMLSelectElement, candidates: readonly ModelOption[]) {
  return candidates.findLast((candidate) => matchesModelOption(field, candidate));
}

function restoreModelOption(field: HTMLSelectElement) {
  if (modelOption && matchesModelOption(field, modelOption)) {
    // Value matching alone can select a different duplicate or miss a .number alias.
    if (!modelOption.option.selected) modelOption.option.selected = true;
    fallbackOption = undefined;
    return true;
  }
  modelOption = undefined;
  return false;
}

function reconcileModelSelection(field: HTMLSelectElement) {
  if (restoreModelOption(field)) return;
  const previousOption = field.selectedOptions[0];
  const value = String(props.modelValue ?? '');
  if (!previousOption || field.value !== value) field.value = value;
  rememberModelSelection(field, previousOption);
}

function noteEdit(this: HTMLSelectElement, event: Event) {
  resetRevision++;
  // Synthetic input still invalidates an older reset, but does not replace a pending edit.
  if (!hasModelValue() || (event.type === 'input' && !event.isTrusted)) return;
  // Several changes can share one Vue flush. Keep earlier candidates until the model settles.
  const edit = { candidates: pendingEdit?.candidates ?? [] };
  pendingEdit = edit;
  const reconcile = async () => {
    await nextTick();
    capturePendingResets();
    if (pendingEdit !== edit) return;
    pendingEdit = undefined;
    if (!hasModelValue()) return;
    const accepted = findAcceptedEditOption(this, edit.candidates);
    if (accepted) modelOption = accepted;
    reconcileModelSelection(this);
  };
  // Trusted events can run microtasks between listeners. For a synchronous dispatch,
  // the microtask already runs after all listeners and before the next task.
  queueMicrotask(() => {
    if (event.eventPhase === Event.NONE) void reconcile();
    else setTimeout(reconcile, 0);
  });
}

watch(
  select,
  (field, _previous, onCleanup) => {
    if (!field) return;
    const stop = observeResetFromRoots(field, (event) => {
      const form = event.target;
      const Form = field.ownerDocument.defaultView?.HTMLFormElement ?? HTMLFormElement;
      if (
        !event.isTrusted ||
        !(form instanceof Form) ||
        event.currentTarget !== Node.prototype.getRootNode.call(form) ||
        !hasModelValue()
      ) {
        return;
      }
      capturePendingResets();
      if (event.defaultPrevented) return;
      const previousOwner = field.form;
      const previousOption = field.selectedOptions[0];
      const previousFallbackOption = fallbackOption;
      const previousModel = props.modelValue;
      const editCandidates = pendingEdit?.candidates;
      let capturedRevision = resetRevision;
      const stillCurrent = () => select.value === field && resetRevision === capturedRevision;
      let reset: { option: HTMLOptionElement | undefined; value: Value | undefined } | undefined;
      const captureReset = () => {
        if (!pendingResetCaptures.has(captureReset)) return;
        if (event.eventPhase !== Event.NONE) {
          if (event.defaultPrevented) pendingResetCaptures.delete(captureReset);
          return;
        }
        pendingResetCaptures.delete(captureReset);
        if (!stillCurrent()) return;
        const option = field.selectedOptions[0];
        const changed = option !== previousOption;
        const currentOwner = field.form;
        // A changed option can show that reset took effect despite an owner move or
        // late cancellation. With no change, require stable ownership and no cancellation
        // flag: a flag read after dispatch does not reveal when it was set.
        if (
          !changed &&
          (previousOwner !== form || currentOwner !== form || event.defaultPrevented)
        ) {
          return;
        }
        // A reset can leave or return to the implicit fallback without adopting it.
        const resetOption =
          option && option === previousFallbackOption && !option.defaultSelected
            ? undefined
            : option;
        reset = { option: resetOption, value: getOptionValue(resetOption) };
        capturedRevision = ++resetRevision;
        pendingEdit = undefined;
      };
      pendingResetCaptures.add(captureReset);

      // Capture before a Vue patch can restore the old selection. For a real reset button
      // the microtask can run during dispatch, so fall back to reading in the next task.
      queueMicrotask(captureReset);
      setTimeout(async () => {
        captureReset();
        if (!reset || !stillCurrent() || !hasModelValue()) return;
        const modelValue = normalizeModelValue(reset.value);
        const previousModelOption = modelOption;
        const candidate =
          reset.option && modelValue !== undefined
            ? { option: reset.option, modelValue }
            : undefined;
        if (
          props['onUpdate:modelValue'] !== undefined &&
          Object.is(props.modelValue, previousModel) &&
          reset.value !== undefined &&
          !Object.is(modelValue, previousModel)
        ) {
          // Preserve the native reset option through the parent's accepting render.
          modelOption = candidate;
          emit('update:modelValue', reset.value);
          await nextTick();
        }
        if (!stillCurrent() || !hasModelValue()) return;
        if (Object.is(props.modelValue, modelValue)) {
          modelOption = candidate;
        } else {
          const accepted = editCandidates && findAcceptedEditOption(field, editCandidates);
          if (accepted) {
            modelOption = accepted;
          } else if (previousModelOption && matchesModelOption(field, previousModelOption)) {
            modelOption = previousModelOption;
          } else if (
            !editCandidates &&
            previousOption &&
            previousOption !== previousFallbackOption &&
            previousModel !== undefined &&
            Object.is(props.modelValue, previousModel) &&
            field.options[previousOption.index] === previousOption &&
            Object.is(normalizeModelValue(getOptionValue(previousOption)), previousModel)
          ) {
            // An unobserved snapshot must match the typed model, not just the submission string.
            modelOption = { option: previousOption, modelValue: previousModel };
          }
        }
        reconcileModelSelection(field);
      }, 0);
    });

    onCleanup(() => {
      resetRevision++;
      pendingResetCaptures.clear();
      stop();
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
            <select
              ref="select"
              v-bind="{ ...native, ...control, ...selectProps }"
              v-select-model="modelValue ?? ''"
            >
              <slot v-if="server && initialValue() === undefined" />
              <SelectOptions v-else :outlet="renderSlot(slots, 'default')" />
            </select>
          </Attrs>
          <FieldChevron :class="selectStyles.chevron" />
        </span>
      </span>
    </template>
  </FieldParts>
</template>
