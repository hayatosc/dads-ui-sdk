<script setup lang="ts">
import { computed, shallowRef, useId } from 'vue';
import { Select } from '@dads-ui/vue/select';

const props = defineProps<{
  alternateOwner?: boolean;
  clearErrorOnInput?: boolean;
  captureInput?: boolean;
  duplicateDefault?: boolean;
  duplicateEdit?: boolean;
  response?: 'decline' | 'replace';
  resetAction?: 'clear-error' | 'replace-model';
  onModelUpdate?: (value: string) => void;
  onNativeInput?: (event: Event) => void;
  onNativeChange?: (event: Event) => void;
}>();
const id = useId();
const primary = `${id}-primary`;
const alternate = `${id}-alternate`;
const value = shallowRef('');
const error = shallowRef('Check your selection.');
const prefecture = computed({
  get: () => value.value,
  set: (selection: string) => {
    props.onModelUpdate?.(selection);
    if (props.response !== 'decline') {
      value.value = props.response === 'replace' ? '京都府' : selection;
    }
  },
});

function input(event: Event) {
  if (props.clearErrorOnInput) error.value = '';
  props.onNativeInput?.(event);
}

function reset() {
  if (props.resetAction === 'clear-error') error.value = '';
  if (props.resetAction === 'replace-model') value.value = '京都府';
}
</script>

<template>
  <form :id="primary" aria-label="Primary form" @reset="reset" />
  <form :id="alternate" aria-label="Alternate form" @reset="reset" />
  <Select
    v-model="prefecture"
    label="都道府県"
    name="prefecture"
    default-value="京都府"
    required
    :error-text="error"
    :form="alternateOwner ? alternate : primary"
    @input="!captureInput && input($event)"
    @input.capture="captureInput && input($event)"
    @change="onNativeChange?.($event)"
  >
    <option v-if="duplicateDefault" value="">未指定</option>
    <option v-if="duplicateEdit" disabled>東京都</option>
    <option value="" :disabled="!duplicateEdit" selected>選択してください</option>
    <option>東京都</option>
    <option>神奈川県</option>
    <option>京都府</option>
  </Select>
  <button type="reset" :form="primary">Reset primary</button>
  <output>Model: {{ prefecture || 'empty' }}</output>
</template>
