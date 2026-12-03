<script setup lang="ts">
import { computed } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import { styles } from '@dads-ui/styles/progress-indicator';

const props = defineProps<{
  kind: 'spinner' | 'linear' | 'static';
  small: boolean;
  indeterminate: boolean;
}>();

const size = computed(() => (props.small ? 24 : 48));
const width = computed(() => (props.small ? 80 : 240));
const circle = computed(() => ({
  cx: size.value / 2,
  cy: size.value / 2,
  r: props.small ? 8 : 22,
  'stroke-width': props.small ? 3 : 4,
}));
</script>

<template>
  <svg
    v-if="kind === 'static'"
    aria-hidden="true"
    :class="styles.static"
    :width="size"
    :height="size"
    viewBox="0 0 48 48"
    fill="none"
  >
    <path
      fill="currentColor"
      d="M17 15c0 2.5 2.2 7 7 7s7-5 7-7H17ZM15 42h18c0-2-1-4.5-1-4.5L24 34l-8 3.5S15 40 15 42Z"
    />
    <path
      stroke="currentColor"
      stroke-width="2"
      d="M24 24C34.5 24 35.5 6 35.5 4.8V4M24 24C13.5 24 12.5 6 12.5 4.8V4M24 24c7 0 11.5 11.8 11.5 18.3V44M24 24c-7 0-11.5 11.8-11.5 18.3V44M9 4h30M9 44h30"
    />
    <circle cx="24" cy="28" r="1" fill="currentColor" />
    <circle cx="24" cy="31" r="1" fill="currentColor" />
  </svg>
  <svg
    v-else-if="kind === 'linear'"
    aria-hidden="true"
    :class="styles.linear"
    v-bind="{ 'data-indeterminate': indeterminate ? '' : undefined }"
    stroke="currentColor"
    fill="none"
    :width="width"
    height="4"
    :viewBox="`0 0 ${width} 4`"
  >
    <line :class="styles.track" x1="0" y1="2" :x2="width" y2="2" stroke-width="4" />
    <line
      :class="cn(styles.linearBar, indeterminate && styles.linearBarIndeterminate)"
      x1="0"
      y1="2"
      :x2="width"
      y2="2"
      stroke-width="4"
      pathLength="100"
    />
    <line :class="styles.border" x1="0" y1="3.5" :x2="width" y2="3.5" stroke-width="1" />
  </svg>
  <svg
    v-else
    aria-hidden="true"
    :class="styles.spinner"
    v-bind="{ 'data-indeterminate': indeterminate ? '' : undefined }"
    stroke="currentColor"
    fill="none"
    :width="size"
    :height="size"
    :viewBox="`0 0 ${size} ${size}`"
  >
    <circle v-bind="circle" :class="styles.track" />
    <g>
      <g>
        <circle
          v-bind="circle"
          :class="cn(styles.spinnerBar, indeterminate && styles.spinnerBarIndeterminate)"
          pathLength="100"
        />
      </g>
    </g>
    <circle v-bind="circle" :class="styles.border" :r="small ? 9.5 : 23.5" stroke-width="1" />
  </svg>
</template>
