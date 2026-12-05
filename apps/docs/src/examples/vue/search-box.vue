<script setup lang="ts">
import { shallowRef, watch } from 'vue';
import { SearchBox } from '@dads-ui/vue/search-box';

const documents = [
  { title: '申請の手引き', scope: 'guide', current: true },
  { title: '申請書様式', scope: 'form', current: true },
  { title: '旧申請書様式', scope: 'form', current: false },
];
const scopes = [
  { label: 'すべて', value: '' },
  { label: '手引き', value: 'guide' },
  { label: '様式', value: 'form' },
];
const query = shallowRef('');
const error = shallowRef<string>();
const results = shallowRef<string[]>();

watch(query, () => {
  error.value = undefined;
});

function search(keyword: string, data?: FormData) {
  const scope = data?.get('scope');
  error.value = keyword ? undefined : '検索語を入力してください。';
  results.value = keyword
    ? documents
        .filter(
          (doc) =>
            doc.title.includes(keyword) &&
            (!scope || doc.scope === scope) &&
            (!data?.has('current') || doc.current),
        )
        .map((doc) => doc.title)
    : undefined;
}

function submit(event: SubmitEvent) {
  if (!(event.currentTarget instanceof HTMLFormElement)) return;
  const data = new FormData(event.currentTarget);
  const value = data.get('q');
  search(typeof value === 'string' ? value.trim() : '', data);
}

function reset() {
  error.value = undefined;
  results.value = undefined;
}
</script>

<template>
  <SearchBox
    v-model="query"
    aria-label="資料検索"
    label="資料を検索"
    support-text="資料名の一部を入力してください。"
    :error-text="error"
    :scope="{ label: '検索対象', name: 'scope', defaultValue: '' }"
    :shortcuts="{ keywords: ['申請書', '手引き'] }"
    @select-shortcut="search"
    @submit.prevent="submit"
    @reset="reset"
  >
    <template #scope="{ initialValue }">
      <option
        v-for="scope in scopes"
        :key="scope.value"
        :value="scope.value"
        v-bind="scope.value === initialValue ? { selected: true } : {}"
      >
        {{ scope.label }}
      </option>
    </template>
    <template #detail>
      <label><input type="checkbox" name="current" /> 現行の資料のみ</label>
    </template>
  </SearchBox>
  <p role="status" class="sr-only">
    {{ error ?? (results ? `検索結果：${results.length}件` : '') }}
  </p>
  <section v-if="results" aria-label="検索結果" class="mt-6">
    <h2>検索結果：{{ results.length }}件</h2>
    <ul>
      <li v-for="title in results" :key="title">{{ title }}</li>
    </ul>
  </section>
</template>
