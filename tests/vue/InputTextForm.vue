<script setup lang="ts">
import { shallowRef, useTemplateRef } from 'vue';
import { InputText } from '@dads-ui/vue/input-text';

const props = defineProps<{ startEmpty?: boolean; trim?: boolean }>();
const initialValue = '初期値';
const model = shallowRef<string | undefined>(props.startEmpty ? undefined : initialValue);
const submitted = shallowRef('');
const field = useTemplateRef<InstanceType<typeof InputText>>('field');

function setFromParent() {
  model.value = '親から設定';
  field.value?.input?.focus();
}

function reset() {
  model.value = initialValue;
}

function submit(event: SubmitEvent) {
  if (event.currentTarget instanceof HTMLFormElement) {
    submitted.value = JSON.stringify([...new FormData(event.currentTarget)]);
  }
}
</script>

<template>
  <form aria-label="Controlled form" @submit.prevent="submit" @reset.prevent="reset">
    <InputText v-if="trim" ref="field" v-model.trim="model" label="Name" name="name" required />
    <InputText v-else ref="field" v-model="model" label="Name" name="name" required />
    <p>Model: {{ model ?? 'empty' }}</p>
    <button type="button" @click="setFromParent">Set from parent</button>
    <button type="reset">Reset model</button>
    <button type="submit">Submit</button>
    <output>{{ submitted }}</output>
  </form>
</template>
