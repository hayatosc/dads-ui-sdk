<script setup lang="ts">
import {
  computed,
  normalizeClass,
  ref,
  useId,
  useTemplateRef,
  watch,
  type HTMLAttributes,
  type ObjectDirective,
} from 'vue';
import { cn } from 'cn';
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
  type ComboboxOptions,
  type ComboboxValueChangeReason,
} from '@ui-sdk/vue/combobox';
import type { ChangeDetails } from '@ui-sdk/core';
import {
  acceptsChange,
  announce,
  listedValue,
  returnsToTrigger,
  type ComboboxMode,
} from '@dads-ui/core/combobox.model';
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
  class?: HTMLAttributes['class'];
}>();
const model = defineModel<string | null>({ default: null });
const id = useId();
const selection = computed(() => props.mode === 'selection');
const selected = computed(() =>
  selection.value ? listedValue(model.value, props.options) : (model.value ?? null),
);
const descriptions = computed(
  () =>
    [props.description && `${id}-hint`, props.error && `${id}-error`].filter(Boolean).join(' ') ||
    undefined,
);
const root = useTemplateRef<HTMLDivElement>('root');
const query = ref('');
const returnFocus = ref(false);
const trigger = () => root.value?.querySelector('button');
const anchor = ref<HTMLButtonElement | null>(null);
const vFocusFilter: ObjectDirective<HTMLInputElement> = { mounted: (input) => input.focus() };
watch(
  [model, selected],
  () => {
    if (selection.value && model.value != null && selected.value === null) model.value = null;
  },
  { immediate: true },
);
function changeValue(value: string | null, details: ChangeDetails<ComboboxValueChangeReason>) {
  if (!acceptsChange(props.mode, details.reason)) details.cancel();
  else model.value = value;
}
const changeOpen: NonNullable<ComboboxOptions<string, false>['onOpenChange']> = (
  open,
  { reason },
) => {
  anchor.value = trigger() ?? null;
  if (open && selection.value) {
    query.value = '';
    // The SDK keeps pointer focus for inline inputs; here the input mounts inside the popup.
    anchor.value?.focus({ preventScroll: true });
  }
  returnFocus.value = returnsToTrigger(props.mode, open, reason);
};
function invalidFocus(event: FocusEvent) {
  if (
    selection.value &&
    event.target instanceof HTMLInputElement &&
    event.target.matches(':invalid') &&
    trigger()?.getAttribute('aria-expanded') === 'false'
  )
    trigger()?.focus();
}
</script>

<template>
  <div
    ref="root"
    v-bind="$attrs"
    :class="cn(styles.root, normalizeClass(props.class))"
    @focusin="invalidFocus"
  >
    <ComboboxRoot
      :value="selected"
      :multiple="false"
      :disabled="!!disabled"
      :allow-custom-value="!selection"
      :announcement="announce"
      v-bind="selection ? { ...(name ? { name } : {}), required: !!required, query } : {}"
      @value-change="changeValue"
      @update:query="query = $event"
      @open-change="changeOpen"
      @open-change-complete="
        (open) => {
          if (!open && returnFocus) trigger()?.focus();
        }
      "
    >
      <label v-if="selection" :id="`${id}-label`" :for="`${id}-trigger`">{{ label }}</label>
      <ComboboxLabel v-else>{{ label }}</ComboboxLabel>
      <p v-if="description" :id="`${id}-hint`">{{ description }}</p>
      <ComboboxTrigger
        v-if="selection"
        :id="`${id}-trigger`"
        :aria-labelledby="`${id}-label ${id}-value`"
        :aria-describedby="descriptions"
        :aria-invalid="error ? true : undefined"
        :class="styles.trigger"
        aria-haspopup="listbox"
      >
        <span :id="`${id}-value`">{{ selected ?? '選択してください' }}</span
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
        <ComboboxInput
          :class="styles.input"
          :aria-label="label"
          :name="name"
          :required="!!required"
          :aria-describedby="descriptions"
          :aria-invalid="error ? true : undefined"
        />
      </div>
      <ComboboxContent :class="styles.popup" :anchor="selection ? anchor : null">
        <div v-if="selection" :class="styles.search">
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
          <ComboboxInput
            v-focus-filter
            :class="styles.input"
            :aria-label="`${label}の候補を検索`"
            :aria-describedby="descriptions"
            :aria-invalid="error ? true : undefined"
          />
        </div>
        <ComboboxEmpty>該当する候補はありません。</ComboboxEmpty>
        <ComboboxList :aria-label="`${label}の候補`">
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
      <p v-if="error" :id="`${id}-error`" :class="styles.error">{{ error }}</p>
    </ComboboxRoot>
  </div>
</template>
