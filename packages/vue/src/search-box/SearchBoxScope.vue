<script lang="ts">
import type { SelectHTMLAttributes } from 'vue';

interface SearchBoxScopeOwnProps {
  label: string;
  name: string;
  id?: string | undefined;
  /** Controlled selection. Observe the proposed value through the native change event. */
  value?: string | undefined;
  /** Initial selection and native reset baseline when value is not supplied. */
  defaultValue?: string | undefined;
}

export type SearchBoxScopeProps = SearchBoxScopeOwnProps &
  Omit<SelectHTMLAttributes, 'multiple' | 'size' | 'value'>;

export interface SearchBoxScopeSlotProps {
  /** Server-only selection hint. Bind `selected` only on the matching option; omit it otherwise. */
  initialValue: string | undefined;
}
</script>

<script setup lang="ts">
import { inject, nextTick, ssrContextKey, useId } from 'vue';
import type { ObjectDirective } from 'vue';
import { styles } from '@dads-ui/styles/search-box';
import { FieldPartsChevron as FieldChevron } from '../field-parts';
import { setSelectDefaultValue } from '../field-parts';
import { typedAttrs } from '../typed-attrs';

defineOptions({ inheritAttrs: false });
const Attrs =
  typedAttrs<
    Omit<SelectHTMLAttributes, keyof SearchBoxScopeOwnProps | 'multiple' | 'size' | 'value'>
  >();
const props = defineProps<SearchBoxScopeOwnProps>();
defineSlots<{ default?: (selection: SearchBoxScopeSlotProps) => unknown }>();
const generatedId = useId();
const initialValue = props.value ?? props.defaultValue;
const serverInitialValue = inject(ssrContextKey, null) ? initialValue : undefined;

function syncSelection(select: HTMLSelectElement) {
  const { value } = props;
  if (value === undefined) return;
  const options = Array.from(select.options);
  const option =
    options.find((option) => option.value === value) ??
    options.find((option) => !option.matches(':disabled'));
  if (option && !option.selected) option.selected = true;
}

let pendingEdit: Event | undefined;
function noteEdit(this: HTMLSelectElement, event: Event) {
  if (props.value === undefined || (event.type === 'input' && !event.isTrusted)) return;
  pendingEdit = event;
  const reconcile = () => {
    if (pendingEdit !== event) return;
    pendingEdit = undefined;
    syncSelection(this);
  };
  queueMicrotask(() => {
    // Trusted dispatch can run microtasks before later native listeners see the edit.
    if (event.eventPhase === Event.NONE) void nextTick(reconcile);
    else setTimeout(reconcile, 0);
  });
}

function hasDefaultSelection(select: HTMLSelectElement, value: string) {
  const options = Array.from(select.options);
  const initial = options.find((option) => option.value === value);
  return (
    initial !== undefined &&
    options.every((option) => option.defaultSelected === (option === initial))
  );
}

let hydrating = false;
const vScopeSelection: ObjectDirective<HTMLSelectElement> = {
  created(select) {
    // Vue calls created before insertion on CSR and on the existing node in hydration.
    hydrating = select.parentNode !== null;
    // Observe input before a fallthrough listener can update the options or label.
    select.addEventListener('input', noteEdit, true);
    select.addEventListener('change', noteEdit, true);
  },
  mounted(select) {
    const value = props.value ?? initialValue;
    // A matching server reset marker allows hydration to keep a user's live selection.
    if (value === undefined || (hydrating && hasDefaultSelection(select, value))) return;
    if (props.value !== undefined) syncSelection(select);
    else setSelectDefaultValue(select, value);
  },
  updated(select) {
    if (!pendingEdit) syncSelection(select);
  },
  beforeUnmount(select) {
    pendingEdit = undefined;
    select.removeEventListener('input', noteEdit, true);
    select.removeEventListener('change', noteEdit, true);
  },
};
</script>

<template>
  <label :class="styles.select" :for="id ?? generatedId">
    <span>{{ label }}</span>
    <Attrs v-slot="native" v-bind="$attrs">
      <select v-scope-selection v-bind="native" :id="id ?? generatedId" :name="name">
        <slot :initial-value="serverInitialValue" />
      </select>
    </Attrs>
    <FieldChevron />
  </label>
</template>
