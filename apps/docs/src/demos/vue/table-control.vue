<script setup lang="ts">
import { computed, shallowRef } from 'vue';
import { Table as DadsTable, TableSortHeader, type TableSortDirection } from '@dads-ui/vue/table';
import {
  TableControl as DadsTableControl,
  TableControlPageSize,
  TableControlPagination,
  TableControlSearch,
} from '@dads-ui/vue/table-control';

const procedures = [
  { id: 'resident', name: '住民票の写し交付', desk: '市民窓口', days: 1 },
  { id: 'tax', name: '納税証明書交付', desk: '税務窓口', days: 1 },
  { id: 'seal', name: '印鑑登録証明書', desk: '市民窓口', days: 1 },
  { id: 'nursery', name: '保育所の入所申請', desk: '子育て窓口', days: 14 },
  { id: 'family', name: '戸籍全部事項証明', desk: '市民窓口', days: 2 },
  { id: 'allowance', name: '児童手当認定請求', desk: '子育て窓口', days: 10 },
  { id: 'move-in', name: '転入届', desk: '市民窓口', days: 1 },
  { id: 'insurance', name: '国民健康保険加入届', desk: '保険年金窓口', days: 3 },
] as const;

const pageSizeOptions = [3, 5, 8] as const;
type SortColumn = 'name' | 'days';

const query = shallowRef('');
const page = shallowRef(1);
const pageSize = shallowRef(3);
const sort = shallowRef<{ column: SortColumn; direction: TableSortDirection }>();

const filtered = computed(() =>
  procedures.filter(({ name, desk }) => name.includes(query.value) || desk.includes(query.value)),
);

const sorted = computed(() => {
  const current = sort.value;
  if (!current) return filtered.value;
  const direction = current.direction === 'ascending' ? 1 : -1;
  return filtered.value.toSorted((a, b) => {
    if (current.column === 'days') return (a.days - b.days) * direction;
    return a.name.localeCompare(b.name, 'ja') * direction;
  });
});

const pageCount = computed(() => Math.ceil(sorted.value.length / pageSize.value));

const visibleRows = computed(() => {
  const currentPage = pageCount.value === 0 ? 1 : Math.min(page.value, pageCount.value);
  return sorted.value.slice((currentPage - 1) * pageSize.value, currentPage * pageSize.value);
});

function handleSearch(value: string) {
  query.value = value;
  page.value = 1;
}

function handlePageSize(value: number) {
  pageSize.value = value;
  page.value = 1;
}

function toggleSort(column: SortColumn) {
  const prev = sort.value;
  sort.value = {
    column,
    direction:
      prev?.column === column && prev.direction === 'ascending' ? 'descending' : 'ascending',
  };
  page.value = 1;
}
</script>

<template>
  <DadsTableControl>
    <template #search>
      <TableControlSearch
        label="手続名または担当窓口で検索"
        :result-count="sorted.length"
        @search="handleSearch"
      />
    </template>
    <DadsTable caption="行政手続き・担当窓口一覧" scrollable highlight-rows cell-border="bottom">
      <thead>
        <tr>
          <TableSortHeader
            label="手続名"
            :direction="sort?.column === 'name' ? sort.direction : undefined"
            @sort="toggleSort('name')"
          />
          <th scope="col">担当窓口</th>
          <TableSortHeader
            label="標準処理日数"
            :direction="sort?.column === 'days' ? sort.direction : undefined"
            @sort="toggleSort('days')"
          />
        </tr>
      </thead>
      <tbody>
        <tr v-for="{ id, name, desk, days } in visibleRows" :key="id">
          <td>{{ name }}</td>
          <td>{{ desk }}</td>
          <td>{{ days }}日以内</td>
        </tr>
        <tr v-if="visibleRows.length === 0">
          <td colspan="3">条件に一致する手続きはありません。</td>
        </tr>
      </tbody>
    </DadsTable>
    <template #pagination>
      <TableControlPagination
        v-model:page="page"
        label="行政手続き一覧のページ"
        :page-count="pageCount"
      />
    </template>
    <template #pageSize>
      <TableControlPageSize :options="pageSizeOptions" :size="pageSize" @select="handlePageSize" />
    </template>
  </DadsTableControl>
</template>
