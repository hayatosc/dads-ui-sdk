<script setup lang="ts">
import {
  getCurrentInstance,
  normalizeClass,
  useTemplateRef,
  type HTMLAttributes,
  type ObjectDirective,
} from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import {
  Combobox as ComboboxRoot,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxItemText,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
} from '@ui-sdk/vue/combobox';
import { comboboxCopy, listedValue, type ComboboxMode } from '@dads-ui/core/combobox.model';
import { useDadsCombobox } from './combobox.composable';
import { styles } from '@dads-ui/styles/combobox';

defineOptions({ inheritAttrs: false });
const props = defineProps<{
  mode: ComboboxMode;
  label: string;
  options: readonly string[];
  name?: string;
  required?: boolean;
  disabled?: boolean;
  description?: string;
  error?: string;
  defaultValue?: string | null;
  class?: HTMLAttributes['class'];
}>();
const model = defineModel<string | null>({ default: null });
const instance = getCurrentInstance();
function hasModelValue() {
  // Resolved props cannot distinguish an omitted model from an explicitly bound null.
  const rawProps = instance?.vnode.props;
  return rawProps != null && ('modelValue' in rawProps || 'model-value' in rawProps);
}
if (!hasModelValue() && props.defaultValue != null) {
  model.value = listedValue(props.defaultValue, props.options);
}
// Like the React adapter, leave a bound value alone on form reset unless a default is supplied.
function resetDefault(): { defaultValue?: string | null } {
  if (props.mode !== 'selection') {
    return props.defaultValue === undefined ? {} : { defaultValue: props.defaultValue };
  }
  return !hasModelValue() || props.defaultValue !== undefined
    ? { defaultValue: listedValue(props.defaultValue, props.options) }
    : {};
}
const root = useTemplateRef<HTMLDivElement>('root');
const { view, query, anchor } = useDadsCombobox(props, root, model, (next) => (model.value = next));
const vFocusFilter: ObjectDirective<HTMLInputElement> = { mounted: (input) => input.focus() };
</script>

<template>
  <div
    ref="root"
    v-bind="$attrs"
    :class="cn(styles.root, normalizeClass(props.class))"
    @focusin="view.focusInvalid($event.target)"
  >
    <ComboboxRoot
      v-bind="{ ...view.root, ...resetDefault() }"
      :value="view.selected"
      :multiple="false"
      @update:query="query = $event"
    >
      <label v-if="view.selection" :id="view.labelId" :for="view.trigger.id">{{ label }}</label>
      <ComboboxLabel v-else>{{ label }}</ComboboxLabel>
      <p v-if="description" :id="view.hintId">{{ description }}</p>
      <ComboboxTrigger v-if="view.selection" v-bind="view.trigger" :class="styles.trigger">
        <span :id="view.valueId">{{ view.selected ?? comboboxCopy.placeholder }}</span
        ><span aria-hidden="true">⌄</span>
      </ComboboxTrigger>
      <div v-else :class="styles.search">
        <svg
          aria-hidden="true"
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
        >
          <circle cx="8" cy="8" r="5.5" />
          <path d="m12 12 5 5" />
        </svg>
        <ComboboxInput :class="styles.input" v-bind="view.input" />
      </div>
      <ComboboxContent :class="styles.popup" :anchor="view.selection ? anchor : null">
        <div v-if="view.selection" :class="styles.search">
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
          >
            <circle cx="8" cy="8" r="5.5" />
            <path d="m12 12 5 5" />
          </svg>
          <ComboboxInput v-focus-filter :class="styles.input" v-bind="view.input" />
        </div>
        <ComboboxEmpty>{{ comboboxCopy.empty }}</ComboboxEmpty>
        <ComboboxList v-bind="view.list">
          <ComboboxItem
            v-for="option in options"
            :key="option"
            :value="option"
            :label="option"
            :class="styles.option"
          >
            <ComboboxItemText
              ><slot name="option" :option="option">{{ option }}</slot></ComboboxItemText
            ><ComboboxItemIndicator aria-hidden="true">✓</ComboboxItemIndicator>
          </ComboboxItem>
        </ComboboxList>
      </ComboboxContent>
      <p v-if="error" :id="view.errorId" :class="styles.error">{{ error }}</p>
    </ComboboxRoot>
  </div>
</template>
