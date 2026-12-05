<script setup lang="ts">
import { computed, shallowRef, useTemplateRef } from 'vue';
import { Select } from '@dads-ui/vue/select';

const props = defineProps<{
  resetDefaults?: boolean;
  numericAliases?: boolean;
  declineStartYearValue?: number;
}>();
const year = shallowRef<number>();
const startYearValue = shallowRef<number>();
const startYear = computed({
  get: () => startYearValue.value,
  set: (value) => {
    if (props.declineStartYearValue === undefined || value !== props.declineStartYearValue) {
      startYearValue.value = value;
    }
  },
});
const field = useTemplateRef('field');

function setFromParent() {
  year.value = 2026;
  field.value?.select?.focus();
}
</script>

<template>
  <form @submit.prevent>
    <Select ref="field" v-model="year" label="Year" name="year" :default-value="2026">
      <option value="" disabled>Choose a year</option>
      <option
        v-for="option in [2024, 2025, 2026]"
        :key="option"
        :value="option"
        :selected="resetDefaults && option === 2025"
      >
        {{ option }}
      </option>
    </Select>
    <button type="button" @click="setFromParent">Next year</button>
    <output aria-label="Year model">Model: {{ year ?? 'empty' }} ({{ typeof year }})</output>
    <Select
      v-model.number="startYear"
      label="Start year"
      name="startYear"
      :support-text="declineStartYearValue === undefined ? undefined : 'Unavailable start year.'"
    >
      <option value="" disabled>Choose a start year</option>
      <option v-if="numericAliases" value="1" disabled>1</option>
      <option :value="resetDefaults || numericAliases ? '01' : '2024'" :selected="resetDefaults">
        {{ resetDefaults || numericAliases ? '01' : '2024' }}
      </option>
      <option value="2025">2025</option>
    </Select>
    <output aria-label="Start year model">
      Model: {{ startYear ?? 'empty' }} ({{ typeof startYear }})
    </output>
  </form>
</template>
