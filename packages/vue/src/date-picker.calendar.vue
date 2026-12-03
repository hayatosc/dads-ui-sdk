<script setup lang="ts">
import { computed, normalizeClass, type HTMLAttributes } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import {
  Calendar as CalendarRoot,
  createCalendarController,
  type CalendarValue,
} from '@ui-sdk/vue/calendar';
import {
  calendarBounds,
  calendarDateInBounds,
  calendarLabels,
} from '@dads-ui/core/date-picker.model';
import { styles } from '@dads-ui/styles/date-picker';
import Button from './button.vue';
import CalendarPanel from './date-picker.panel.vue';
import { useDatePickerToday } from './date-picker.today';

defineOptions({ inheritAttrs: false });
const props = defineProps<{
  label: string;
  defaultValue?: string | null;
  modelValue?: string | null;
  min?: string;
  max?: string;
  disabled?: boolean;
  class?: HTMLAttributes['class'];
}>();
const emit = defineEmits<{ 'update:modelValue': [value: string | null] }>();
const controller = createCalendarController();
const today = useDatePickerToday();
const bounds = computed(() => calendarBounds(today.value, props.min, props.max));
const allowedToday = computed(() => calendarDateInBounds(today.value, bounds.value));

function setValue(value: CalendarValue) {
  if (typeof value === 'string' || value === null) emit('update:modelValue', value);
}

function clear() {
  controller.setValue(null);
}

function selectToday() {
  const date = allowedToday.value;
  if (!date) return;
  controller.setMonth(date.slice(0, 7));
  controller.setValue(date);
}
</script>

<template>
  <CalendarRoot
    v-bind="{
      ...$attrs,
      ...bounds,
      ...(today && { today }),
      ...(modelValue !== undefined && { value: modelValue }),
    }"
    :controller="controller"
    :default-value="defaultValue ?? null"
    :disabled="disabled"
    mode="single"
    locale="ja-JP"
    :fixed-weeks="false"
    :show-outside-days="false"
    role="group"
    :aria-label="label"
    :class="cn(styles.calendar, normalizeClass(props.class))"
    @update:value="setValue"
  >
    <CalendarPanel>
      <template #footer>
        <Button variant="text" size="sm" :disabled="disabled" v-bind="{ onClick: clear }">
          {{ calendarLabels.clear }}
        </Button>
        <Button
          variant="outline"
          size="sm"
          :disabled="disabled || !allowedToday"
          v-bind="{ onClick: selectToday }"
        >
          {{ calendarLabels.today }}
        </Button>
      </template>
    </CalendarPanel>
  </CalendarRoot>
</template>
