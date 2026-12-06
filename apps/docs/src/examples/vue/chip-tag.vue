<script setup lang="ts">
import { computed, nextTick, ref, useId, useTemplateRef } from 'vue';
import { ChipTag } from '@dads-ui/vue/chip-tag';

const choices = [
  { value: 'online', label: 'オンライン対応' },
  { value: 'no-reservation', label: '予約不要' },
];
const choiceId = useId();
const choiceInputs = useTemplateRef<HTMLInputElement[]>('choiceInputs');
const selected = ref(choices.map(({ value }) => value));
const selectedChoices = computed(() =>
  choices.filter(({ value }) => selected.value.includes(value)),
);

async function remove(value: string) {
  selected.value = selected.value.filter((item) => item !== value);
  await nextTick();
  choiceInputs.value?.find((input) => input.value === value)?.focus();
}
</script>

<template>
  <section class="space-y-4">
    <h2>検索条件</h2>
    <div class="flex flex-wrap gap-4">
      <label v-for="choice in choices" :key="choice.value" :for="`${choiceId}-${choice.value}`">
        <input
          :id="`${choiceId}-${choice.value}`"
          ref="choiceInputs"
          v-model="selected"
          type="checkbox"
          :value="choice.value"
        />
        {{ choice.label }}
      </label>
    </div>
    <div aria-live="polite" class="flex flex-wrap gap-2">
      <ChipTag
        v-for="choice in selectedChoices"
        :key="choice.value"
        :label="choice.label"
        @remove="remove(choice.value)"
      />
      <p v-if="!selectedChoices.length">条件は選択されていません。</p>
    </div>
  </section>
</template>
