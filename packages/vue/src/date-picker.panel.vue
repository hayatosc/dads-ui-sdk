<script setup lang="ts">
import { formatDate } from '@ui-sdk/core/date';
import {
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekdays,
  CalendarWeeks,
  CalendarYearSelect,
} from '@ui-sdk/vue/calendar';
import { styles, visuallyHidden } from '@dads-ui/styles/date-picker';
import Button from './button.vue';
import FieldChevron from './field-parts.chevron.vue';
import { selectStyles } from './select.vue';

defineSlots<{ footer: () => unknown }>();

function yearLabel(year: number) {
  const era = formatDate(`${String(year).padStart(4, '0')}-01-01`, 'ja-JP-u-ca-japanese', {
    year: 'numeric',
    era: 'long',
  });
  return `${year}年(${era})`;
}
</script>

<template>
  <div :class="styles.calendarControls">
    <span :class="selectStyles.root">
      <span :class="selectStyles.control">
        <CalendarYearSelect
          v-slot="{ state }"
          :class="selectStyles.select"
          data-size="sm"
          aria-label="表示する年"
        >
          <option
            v-for="option in state.options"
            :key="option.value"
            :value="option.value"
            :disabled="option.disabled"
            :selected="option.value === state.value"
          >
            {{ yearLabel(option.value) }}
          </option>
        </CalendarYearSelect>
        <FieldChevron :class="selectStyles.chevron" />
      </span>
    </span>
    <div :class="styles.calendarNavigation">
      <CalendarPrevious aria-label="前の月">
        <template #render="{ props }">
          <Button v-bind="props" variant="outline" size="sm" :class="styles.calendarNavButton">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path
                fill="currentColor"
                d="m5.27 8 5.33-5.33-.93-.94L3.4 8l6.27 6.27.93-.94L5.27 8Z"
              />
            </svg>
          </Button>
        </template>
      </CalendarPrevious>
      <CalendarHeading v-slot="{ state }">
        <span :class="visuallyHidden">{{ state.month.slice(0, 4) }}年</span>
        {{ Number(state.month.slice(5, 7)) }}月
      </CalendarHeading>
      <CalendarNext aria-label="次の月">
        <template #render="{ props }">
          <Button v-bind="props" variant="outline" size="sm" :class="styles.calendarNavButton">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path
                fill="currentColor"
                d="m6 1.73-.93.94L10.4 8l-5.33 5.33.93.94L12.27 8 6 1.73Z"
              />
            </svg>
          </Button>
        </template>
      </CalendarNext>
    </div>
  </div>
  <CalendarGrid :class="styles.calendarGrid">
    <CalendarWeekdays />
    <CalendarWeeks v-slot="{ cell }">
      <CalendarDay :key="cell.date" :value="cell.date">
        <span>{{ Number(cell.date.slice(8)) }}</span>
      </CalendarDay>
    </CalendarWeeks>
  </CalendarGrid>
  <div :class="styles.calendarFooter"><slot name="footer" /></div>
</template>
