<script setup lang="ts">
import { computed, shallowRef } from 'vue';
import { Checkbox, CheckboxGroup } from '@dads-ui/vue/checkbox';

const topics = ['広報', '防災'];
const selected = shallowRef(['広報']);
const submitted = shallowRef('');
const allSelected = computed({
  get: () => selected.value.length === topics.length,
  set: (checked: boolean) => (selected.value = checked ? [...topics] : []),
});
const partiallySelected = computed(() => selected.value.length > 0 && !allSelected.value);

function submit(event: SubmitEvent) {
  if (!(event.currentTarget instanceof HTMLFormElement)) return;
  const data = new FormData(event.currentTarget);
  submitted.value = data.getAll('topic').join('、') || '未選択';
}

function reset() {
  selected.value = ['広報'];
  submitted.value = '';
}
</script>

<template>
  <form aria-label="配信設定" class="grid gap-4" @submit.prevent="submit" @reset.prevent="reset">
    <CheckboxGroup
      label="配信する情報"
      support-text="受け取りたい情報を1つ以上選んでください。"
      :error-text="selected.length ? undefined : '情報を選択してください。'"
    >
      <Checkbox
        v-model="allSelected"
        label="すべて選択"
        size="md"
        :indeterminate="partiallySelected"
      />
      <Checkbox
        v-for="topic in topics"
        :key="topic"
        v-model="selected"
        :label="topic"
        name="topic"
        :value="topic"
      />
      <Checkbox label="イベント（配信準備中）" name="topic" value="イベント" disabled />
    </CheckboxGroup>
    <div class="flex gap-4">
      <button type="submit" class="underline">送信</button>
      <button type="reset" class="underline">初期値に戻す</button>
    </div>
    <output v-if="submitted">送信内容: {{ submitted }}</output>
  </form>
</template>
