<script setup lang="ts">
import { shallowRef } from 'vue';
import { Radio, RadioGroup } from '@dads-ui/vue/radio';

const methods = [
  { label: '郵送', value: 'mail' },
  { label: '窓口', value: 'counter' },
];
const method = shallowRef<string>();
const attempted = shallowRef(false);
const submitted = shallowRef('');

function submit(event: SubmitEvent) {
  if (!(event.currentTarget instanceof HTMLFormElement)) return;
  const value = new FormData(event.currentTarget).get('method');
  submitted.value = methods.find((method) => method.value === value)?.label ?? '';
}
</script>

<template>
  <form aria-label="受け取り設定" class="grid justify-items-start gap-4" @submit.prevent="submit">
    <RadioGroup
      label="書類の受け取り方法（必須）"
      support-text="いずれか1つを選んでください。"
      :error-text="
        attempted && method === undefined ? '受け取り方法を選択してください。' : undefined
      "
    >
      <Radio
        v-for="option in methods"
        :key="option.value"
        v-model="method"
        :label="option.label"
        name="method"
        :value="option.value"
        required
        @invalid="attempted = true"
      />
      <Radio label="宅配（受付終了）" name="method" value="delivery" disabled />
    </RadioGroup>
    <button type="submit" class="underline">選択内容を確認</button>
    <output v-if="submitted">受け取り方法：{{ submitted }}</output>
  </form>
</template>
