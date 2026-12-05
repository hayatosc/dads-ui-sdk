<script setup lang="ts">
import { shallowRef, useTemplateRef } from 'vue';
import { Textarea } from '@dads-ui/vue/textarea';

const props = defineProps<{
  startEmpty?: boolean;
  trim?: boolean;
  onModelUpdate?: (value: string) => void;
  onNativeInput?: () => void;
}>();
const initialValue = '初期\n入力';
const model = shallowRef<string | undefined>(props.startEmpty ? undefined : initialValue);
const submitted = shallowRef('');
const field = useTemplateRef<InstanceType<typeof Textarea>>('field');

function setFromParent() {
  model.value = '親から\n設定';
  field.value?.textarea?.focus();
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
    <Textarea
      v-if="trim"
      ref="field"
      v-model.trim="model"
      label="Note"
      name="note"
      support-text="Use several lines."
      :character-limit="5"
      required
      @update:model-value="onModelUpdate"
      @input="onNativeInput"
    />
    <Textarea
      v-else
      ref="field"
      v-model="model"
      label="Note"
      name="note"
      support-text="Use several lines."
      :character-limit="5"
      required
      @update:model-value="onModelUpdate"
      @input="onNativeInput"
    />
    <output aria-label="Model">{{ JSON.stringify(model ?? null) }}</output>
    <button type="button" @click="setFromParent">Set from parent</button>
    <button type="reset">Reset model</button>
    <button type="submit">Submit</button>
    <output aria-label="Submitted">{{ submitted }}</output>
  </form>
</template>
