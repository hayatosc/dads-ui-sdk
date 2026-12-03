<script lang="ts">
export { default as Calendar } from './date-picker.calendar.vue';
</script>

<script setup lang="ts">
import {
  computed,
  nextTick,
  normalizeClass,
  shallowRef,
  useId,
  useTemplateRef,
  watch,
  watchPostEffect,
  type FieldsetHTMLAttributes,
  type ComponentPublicInstance,
} from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import { todayDate } from '@ui-sdk/core/date';
import {
  DatePicker as DatePickerRoot,
  DatePickerPreset,
  type DatePickerValue,
} from '@ui-sdk/vue/date-picker';
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@ui-sdk/vue/popover';
import {
  calendarBounds,
  calendarDateInBounds,
  calendarLabels,
  datePickerAvailability,
  datePickerCalendarLabels,
  calendarMonthInBounds,
  adjacentDateField,
  dateFieldLabels,
  dateFieldMaxLength,
  dateFieldOrder,
  dateFieldsMonth,
  fromDate,
  validateDate,
  visibleDateError,
  type DateFields,
} from '@dads-ui/core/date-picker.model';
import {
  consolidatedFields,
  separatedFields,
  styles,
  visuallyHidden,
} from '@dads-ui/styles/date-picker';
import Button from './button.vue';
import CalendarPanel from './date-picker.panel.vue';
import { useDatePickerToday } from './date-picker.today';

defineOptions({ inheritAttrs: false });
const props = withDefaults(
  defineProps<{
    label: string;
    name?: string;
    form?: string;
    description?: string;
    defaultValue?: string | null;
    modelValue?: string | null;
    min?: string;
    max?: string;
    required?: boolean;
    disabled?: boolean;
    readonly?: boolean;
    ariaDisabled?: boolean | 'true' | 'false';
    layout?: 'consolidated' | 'separated';
    withCalendar?: boolean;
    size?: 'sm' | 'md' | 'lg';
    ariaDescribedby?: FieldsetHTMLAttributes['aria-describedby'];
    class?: FieldsetHTMLAttributes['class'];
  }>(),
  { defaultValue: null, layout: 'consolidated', size: 'md' },
);
const emit = defineEmits<{ 'update:modelValue': [value: string | null] }>();
const id = useId();
const hiddenInput = useTemplateRef<HTMLInputElement>('hiddenInput');
const inputs: Partial<Record<keyof DateFields, HTMLInputElement>> = {};
const draft = shallowRef(
  fromDate(props.modelValue === undefined ? props.defaultValue : props.modelValue),
);
const visited = shallowRef(false);
const open = shallowRef(false);
const viewMonth = shallowRef<string>();
const calendarNames = computed(() => datePickerCalendarLabels(props.label));
const today = useDatePickerToday(() => props.withCalendar);
const bounds = computed(() => calendarBounds(today.value, props.min, props.max));
const popupMonth = computed(() => {
  const month = viewMonth.value ?? (today.value ?? todayDate()).slice(0, 7);
  return calendarMonthInBounds(month, bounds.value);
});
const validation = computed(() => validateDate(draft.value, props.required, props.min, props.max));
const calendarValue = computed(() => calendarDateInBounds(validation.value.value, bounds.value));
const isReadOnly = computed(() => props.readonly);
// DADS keeps an aria-disabled field focusable and read-only rather than natively disabled.
const availability = computed(() =>
  datePickerAvailability({
    withCalendar: props.withCalendar,
    disabled: props.disabled,
    readOnly: isReadOnly.value,
    ariaDisabled: props.ariaDisabled,
  }),
);
const inert = computed(() => availability.value.inert);
const error = computed(() =>
  visibleDateError(
    validation.value.problem,
    visited.value,
    props.disabled,
    isReadOnly.value,
    inert.value,
  ),
);
const parts = computed(() => (props.layout === 'separated' ? separatedFields : consolidatedFields));
const describedBy = computed(
  () =>
    [props.description && `${id}-hint`, error.value && `${id}-error`, props.ariaDescribedby]
      .filter(Boolean)
      .join(' ') || undefined,
);

let pendingModelUpdate: { value: string | null } | undefined;

function emitModelUpdate(value: string | null) {
  const pending = { value };
  pendingModelUpdate = pending;
  emit('update:modelValue', value);
  // Preserve the draft for a v-model echo in this flush, not for a later parent assignment.
  void nextTick(() => {
    if (pendingModelUpdate === pending) pendingModelUpdate = undefined;
  });
}

watch(
  () => props.modelValue,
  (next) => {
    const isEcho = pendingModelUpdate && next === pendingModelUpdate.value;
    pendingModelUpdate = undefined;
    if (!isEcho) draft.value = fromDate(next ?? null);
  },
);
watchPostEffect(() => inputs.year?.setCustomValidity(validation.value.problem));
watch(
  () => availability.value.calendarAvailable,
  (enabled) => {
    if (!enabled) open.value = false;
  },
);
watch(
  hiddenInput,
  (field, _, onCleanup) => {
    if (!field) return;
    // An external form can be mounted or replaced without changing the input or its form attribute.
    const root = field.getRootNode();
    let timer: number | undefined;
    const reset = (event: Event) => {
      if (event.target !== field.form) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (event.defaultPrevented) return;
        draft.value = fromDate(props.defaultValue);
        visited.value = false;
        open.value = false;
        emitModelUpdate(validation.value.value);
      });
    };
    root.addEventListener('reset', reset, true);
    onCleanup(() => {
      window.clearTimeout(timer);
      root.removeEventListener('reset', reset, true);
    });
  },
  { flush: 'post' },
);

function update(next: DateFields) {
  if (!availability.value.editable || inputs.year?.matches(':disabled')) {
    return;
  }
  const previous = validation.value.value;
  draft.value = next;
  const { value, problem } = validation.value;
  inputs.year?.setCustomValidity(problem);
  if (previous !== value) emitModelUpdate(value);
}

function setInput(field: keyof DateFields, element: Element | ComponentPublicInstance | null) {
  if (element instanceof HTMLInputElement) inputs[field] = element;
  else delete inputs[field];
}

function edit(field: keyof DateFields, event: Event) {
  if (event.currentTarget instanceof HTMLInputElement) {
    update({ ...draft.value, [field]: event.currentTarget.value });
  }
}

function navigate(index: number, event: KeyboardEvent) {
  const field = event.currentTarget;
  if (event.isComposing || !(field instanceof HTMLInputElement)) return;
  const target = adjacentDateField(index, props.layout === 'separated', event, {
    selectionStart: field.selectionStart,
    selectionEnd: field.selectionEnd,
    valueLength: field.value.length,
  });
  if (target) {
    event.preventDefault();
    inputs[target]?.focus();
  }
}

function markVisited(event: FocusEvent) {
  const { currentTarget, relatedTarget } = event;
  if (
    !open.value &&
    currentTarget instanceof HTMLFieldSetElement &&
    !(relatedTarget instanceof Node && currentTarget.contains(relatedTarget))
  )
    visited.value = true;
}

function toggleCalendar(next: boolean) {
  if (next && inert.value) return;
  if (next) viewMonth.value = dateFieldsMonth(draft.value) ?? viewMonth.value;
  open.value = next;
}

function selectDate(value: DatePickerValue) {
  if (typeof value !== 'string' && value !== null) return;
  update(fromDate(value));
  visited.value = false;
}

function clear() {
  selectDate(null);
  open.value = false;
}
</script>

<template>
  <fieldset
    v-bind="$attrs"
    :class="cn(styles.root, normalizeClass(props.class))"
    :disabled="disabled"
    :form="form"
    :aria-describedby="describedBy"
    @focusout="markVisited"
  >
    <legend>{{ label }}</legend>
    <p v-if="description" :id="`${id}-hint`">{{ description }}</p>
    <input
      ref="hiddenInput"
      type="hidden"
      :form="form"
      :name="name"
      :value="validation.value ?? ''"
    />
    <div :class="styles.controls" v-bind="{ 'data-size': size }">
      <div
        :class="parts.inputs"
        v-bind="{
          'data-error': Boolean(error) || undefined,
          'data-disabled': disabled || inert || undefined,
          'data-readonly': isReadOnly || undefined,
        }"
      >
        <label v-for="(field, index) in dateFieldOrder" :key="field" :class="parts[field]">
          <span :class="parts.label">{{ dateFieldLabels[field] }}</span>
          <input
            :ref="(el) => setInput(field, el)"
            type="text"
            inputmode="numeric"
            :maxlength="dateFieldMaxLength[field]"
            :class="parts.input"
            :form="form"
            :value="draft[field]"
            :required="required"
            :disabled="disabled"
            :readonly="isReadOnly || inert"
            :aria-disabled="ariaDisabled"
            :aria-invalid="error ? true : undefined"
            :aria-describedby="describedBy"
            @input="edit(field, $event)"
            @invalid="visited = true"
            @keydown="navigate(index, $event)"
          />
        </label>
      </div>
      <Popover v-if="withCalendar" modal :open="open" @update:open="toggleCalendar">
        <PopoverTrigger
          :class="styles.calendarButton"
          :disabled="disabled || isReadOnly"
          :aria-disabled="ariaDisabled"
          :aria-label="calendarNames.trigger"
        >
          <svg :class="styles.calendarIcon" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M9 16.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5ZM5 22a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1V2h2v2h8V2h2v2h1a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5Zm0-2h14V10H5v10Z"
            />
          </svg>
          <svg :class="styles.calendarChevron" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" d="M12 17.1 3 8l1-1 8 8 8-8 1 1Z" />
          </svg>
        </PopoverTrigger>
        <PopoverContent
          :class="cn(styles.calendar, styles.popover)"
          initial-focus='[role="gridcell"][tabindex="0"]'
          final-focus="trigger"
          align="start"
          :side-offset="4"
        >
          <PopoverTitle :class="visuallyHidden">{{ calendarNames.dialog }}</PopoverTitle>
          <DatePickerRoot
            v-bind="{ ...bounds, ...(today && { today }) }"
            v-model:open="open"
            mode="single"
            locale="ja-JP"
            :value="calendarValue"
            :month="popupMonth"
            :disabled="disabled"
            :read-only="isReadOnly"
            :fixed-weeks="false"
            :show-outside-days="false"
            @update:month="viewMonth = $event"
            @update:value="selectDate"
          >
            <CalendarPanel>
              <template #footer>
                <Button variant="text" size="sm" v-bind="{ onClick: clear }">{{
                  calendarLabels.clear
                }}</Button>
                <DatePickerPreset :value="today" :disabled="!today">
                  <template #render="{ props }">
                    <Button v-bind="props" variant="outline" size="sm">{{
                      calendarLabels.today
                    }}</Button>
                  </template>
                </DatePickerPreset>
              </template>
            </CalendarPanel>
          </DatePickerRoot>
        </PopoverContent>
      </Popover>
    </div>
    <p v-if="error" :id="`${id}-error`" :class="styles.errorText">{{ error }}</p>
  </fieldset>
</template>
