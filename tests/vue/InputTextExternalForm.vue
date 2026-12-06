<script setup lang="ts">
import { computed, shallowRef, useId } from 'vue';
import { InputText } from '@dads-ui/vue/input-text';

const props = defineProps<{
  alternateOwner?: boolean;
  declineUpdates?: boolean;
  initialError?: string;
  parentValue?: string;
  onModelUpdate?: (value: string) => void;
}>();
const id = useId();
const email = shallowRef('initial@example.jp');
const errorText = shallowRef(props.initialError ?? '');
const model = computed({
  get: () => props.parentValue ?? email.value,
  set: (value: string) => {
    props.onModelUpdate?.(value);
    if (!props.declineUpdates) email.value = value;
  },
});
</script>

<template>
  <form :id="id" aria-label="Primary form" @reset="errorText = ''">
    <button type="reset">Reset primary</button>
  </form>
  <form :id="`${id}-alternate`" aria-label="Alternate form" />
  <InputText
    v-model="model"
    :form="alternateOwner ? `${id}-alternate` : id"
    label="Email"
    :error-text="errorText"
    name="email"
    type="email"
  />
  <p>Model: {{ model }}</p>
</template>
