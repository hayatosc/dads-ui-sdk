<script setup lang="ts">
import { computed, shallowRef } from 'vue';
import DadsButton, { ButtonLink } from '@dads-ui/vue/button';
import DadsTable, { TableSortHeader, type TableSortDirection } from '@dads-ui/vue/table';
import DadsTableControl, {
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

const facilities = [
  { id: 'main', name: '本庁舎 総合窓口', hours: '平日 8:30〜17:15', area: '中央地区' },
  { id: 'north', name: '北部地域センター', hours: '平日 8:30〜17:15', area: '北部地区' },
  { id: 'south', name: '南部地域センター', hours: '平日 8:30〜17:15', area: '南部地区' },
  { id: 'station', name: '駅前サービスコーナー', hours: '全日 9:00〜19:00', area: '中央地区' },
] as const;

const pageSizeOptions = [3, 5, 8] as const;
type SortColumn = 'name' | 'days';

const query = shallowRef('');
const page = shallowRef(1);
const pageSize = shallowRef(3);
const sort = shallowRef<{ column: SortColumn; direction: TableSortDirection }>();

const facilityQuery = shallowRef('');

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

const csvHref = computed(() => {
  const csv = [
    '手続名,担当窓口,標準処理日数',
    ...sorted.value.map(({ name, desk, days }) => `${name},${desk},${days}日`),
  ].join('\r\n');
  return `data:text/csv;charset=utf-8,${encodeURIComponent('\uFEFF' + csv)}`;
});

const filteredFacilities = computed(() =>
  facilities.filter(
    ({ name, area }) => name.includes(facilityQuery.value) || area.includes(facilityQuery.value),
  ),
);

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

function resetSort() {
  sort.value = undefined;
  page.value = 1;
}
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">
        検索・並び替え・ページネーション・表示件数・アクション
      </h2>
      <DadsTableControl>
        <template #search>
          <TableControlSearch
            label="手続名または担当窓口で検索"
            :result-count="sorted.length"
            @search="handleSearch"
          />
        </template>
        <template #actions>
          <DadsButton variant="outline" size="sm" @click="resetSort">並び順を初期化</DadsButton>
          <ButtonLink variant="outline" size="sm" download="手続一覧.csv" :href="csvHref">
            CSVダウンロード
          </ButtonLink>
        </template>
        <DadsTable
          caption="行政手続き・担当窓口一覧"
          scrollable
          highlight-rows
          cell-border="bottom"
        >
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
          <TableControlPageSize
            :options="pageSizeOptions"
            :size="pageSize"
            @select="handlePageSize"
          />
        </template>
      </DadsTableControl>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">検索と件数表示のみ（シンプル構成）</h2>
      <DadsTableControl>
        <template #search>
          <TableControlSearch
            label="施設名または地区名で検索"
            :result-count="filteredFacilities.length"
            @search="(value) => (facilityQuery = value)"
          />
        </template>
        <DadsTable caption="窓口施設の受付時間一覧" scrollable cell-border="bottom">
          <thead>
            <tr>
              <th scope="col">施設名</th>
              <th scope="col">地区</th>
              <th scope="col">受付時間</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="{ id, name, area, hours } in filteredFacilities" :key="id">
              <td>{{ name }}</td>
              <td>{{ area }}</td>
              <td>{{ hours }}</td>
            </tr>
            <tr v-if="filteredFacilities.length === 0">
              <td colspan="3">該当する施設は見つかりませんでした。</td>
            </tr>
          </tbody>
        </DadsTable>
      </DadsTableControl>
    </section>
  </div>
</template>
