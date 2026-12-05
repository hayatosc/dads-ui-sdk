<script setup lang="ts">
import { ref } from 'vue';
import { Button as DadsButton } from '@dads-ui/vue/button';
import { Combobox as DadsCombobox } from '@dads-ui/vue/combobox';
const props = defineProps<{ mode: 'selection' | 'suggestion' }>();
const value = ref<string | null>(null);
const options = ref(['Sapporo', 'Tokyo', 'Osaka']);
const result = ref('not submitted');
function submit(event: SubmitEvent) {
  if (event.currentTarget instanceof HTMLFormElement)
    result.value = JSON.stringify([...new FormData(event.currentTarget)]);
}
</script>
<template>
  <form @submit.prevent="submit">
    <DadsCombobox
      v-model="value"
      :mode="props.mode"
      label="City"
      name="city"
      required
      description="Choose a destination"
      :options="options"
    >
      <template #option="{ option }">{{ option }}<span aria-hidden="true"> •</span></template>
    </DadsCombobox>
    <p>Model: {{ value ?? 'none' }}</p>
    <DadsButton type="submit">Save</DadsButton>
    <button type="button" @click="value = 'Osaka'">Set Osaka</button>
    <button type="button" @click="options = ['Sapporo', 'Tokyo']">Remove Osaka</button>
    <output>{{ result }}</output>
  </form>
</template>
