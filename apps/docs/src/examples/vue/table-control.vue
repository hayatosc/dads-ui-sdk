<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  TableControl as DadsTableControl,
  TableControlPageSize,
  TableControlPagination,
  TableControlSearch,
} from '@dads-ui/vue/table-control';

const services = [
  { name: '住民票の写し', desk: '市民窓口' },
  { name: '納税証明書', desk: '税務窓口' },
  { name: '印鑑登録証明書', desk: '市民窓口' },
  { name: '保育所の入所申請', desk: '子育て窓口' },
  { name: '戸籍証明書', desk: '市民窓口' },
  { name: '児童手当', desk: '子育て窓口' },
];
const sizeOptions = [2, 4, 6];
const query = ref('');
const page = ref(1);
const size = ref(2);
const matches = computed(() =>
  services.filter(({ name, desk }) => name.includes(query.value) || desk.includes(query.value)),
);
const pageCount = computed(() => Math.ceil(matches.value.length / size.value));
const rows = computed(() =>
  matches.value.slice((page.value - 1) * size.value, page.value * size.value),
);
const downloadHref = computed(() => {
  const csv = ['手続名,担当窓口', ...matches.value.map(({ name, desk }) => `${name},${desk}`)].join(
    '\r\n',
  );
  return `data:text/csv;charset=utf-8,${encodeURIComponent('\uFEFF' + csv)}`;
});

function search(value: string) {
  query.value = value;
  page.value = 1;
}

function selectSize(value: number) {
  size.value = value;
  page.value = 1;
}
</script>

<template>
  <DadsTableControl>
    <template #search>
      <TableControlSearch
        label="手続名または担当窓口"
        :result-count="matches.length"
        @search="search"
      />
    </template>
    <template #actions>
      <a
        class="rounded-dads-8 border px-4 py-2 font-bold"
        download="手続一覧.csv"
        :href="downloadHref"
      >
        CSVダウンロード
      </a>
    </template>
    <table class="w-full border-collapse text-start [&_td]:border-b [&_td]:p-3 [&_th]:p-3">
      <caption class="pb-2 text-start text-xl font-bold">
        手続別の担当窓口一覧
      </caption>
      <thead class="bg-(--color-neutral-solid-gray-100)">
        <tr>
          <th scope="col">手続名</th>
          <th scope="col">担当窓口</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="{ name, desk } in rows" :key="name">
          <td>{{ name }}</td>
          <td>{{ desk }}</td>
        </tr>
        <tr v-if="rows.length === 0">
          <td colspan="2">該当する手続はありません。</td>
        </tr>
      </tbody>
    </table>
    <template #pagination>
      <TableControlPagination v-model:page="page" :page-count="pageCount" />
    </template>
    <template #pageSize>
      <TableControlPageSize :options="sizeOptions" :size="size" @select="selectSize" />
    </template>
  </DadsTableControl>
</template>
