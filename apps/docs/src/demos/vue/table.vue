<script setup lang="ts">
import { computed, shallowRef } from 'vue';
import { Checkbox as DadsCheckbox } from '@dads-ui/vue/checkbox';
import { Table as DadsTable, TableSortHeader, type TableSortDirection } from '@dads-ui/vue/table';

const receptionDesks = [
  { id: 'center', name: '市民センター', morning: 12, afternoon: 15 },
  { id: 'hall', name: '地域会館', morning: 8, afternoon: 9 },
  { id: 'branch', name: '北部支所', morning: 6, afternoon: 11 },
] as const;

const certificateFees = [
  { name: '住民票の写し', counter: '300円', convenience: '200円' },
  { name: '印鑑登録証明書', counter: '300円', convenience: '200円' },
  { name: '戸籍全部事項証明書', counter: '450円', convenience: '350円' },
] as const;

const monthlyStats = [
  { id: 'apr', month: '4月', count: 1420, onlineRate: 68 },
  { id: 'may', month: '5月', count: 1180, onlineRate: 72 },
  { id: 'jun', month: '6月', count: 1560, onlineRate: 75 },
] as const;

type SortColumn = 'count' | 'onlineRate';

const selectedIds = shallowRef<ReadonlySet<string>>(new Set(['apr']));
const sort = shallowRef<{ column: SortColumn; direction: TableSortDirection }>();

const allSelected = computed(() => selectedIds.value.size === monthlyStats.length);
const indeterminate = computed(() => selectedIds.value.size > 0 && !allSelected.value);

const sortedStats = computed(() => {
  const current = sort.value;
  if (!current) return monthlyStats;
  return monthlyStats.toSorted(
    (a, b) =>
      (a[current.column] - b[current.column]) * (current.direction === 'ascending' ? 1 : -1),
  );
});

function toggleAll(checked: boolean) {
  selectedIds.value = new Set(checked ? monthlyStats.map((row) => row.id) : []);
}

function toggleRow(id: string, checked: boolean) {
  const next = new Set(selectedIds.value);
  if (checked) next.add(id);
  else next.delete(id);
  selectedIds.value = next;
}

function toggleSort(column: SortColumn) {
  const prev = sort.value;
  sort.value = {
    column,
    direction:
      prev?.column === column && prev.direction === 'ascending' ? 'descending' : 'ascending',
  };
}
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">基本</h2>
      <DadsTable caption="表1　相談窓口の受付件数" scrollable cell-border="bottom">
        <thead>
          <tr>
            <th scope="col">受付窓口</th>
            <th scope="col">午前</th>
            <th scope="col">午後</th>
            <th scope="col">合計</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="desk in receptionDesks" :key="desk.id">
            <th scope="row">{{ desk.name }}</th>
            <td>{{ desk.morning }}件</td>
            <td>{{ desk.afternoon }}件</td>
            <td>{{ desk.morning + desk.afternoon }}件</td>
          </tr>
        </tbody>
      </DadsTable>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">高密度・全罫線・ストライプ</h2>
      <DadsTable
        caption="表2　証明書の手数料一覧"
        size="dense"
        scrollable
        striped
        highlight-rows
        cell-border="all"
      >
        <thead>
          <tr>
            <th scope="col">証明書の種類</th>
            <th scope="col">窓口交付</th>
            <th scope="col">コンビニ交付</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="fee in certificateFees" :key="fee.name">
            <td>{{ fee.name }}</td>
            <td>{{ fee.counter }}</td>
            <td>{{ fee.convenience }}</td>
          </tr>
        </tbody>
      </DadsTable>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">セル結合</h2>
      <DadsTable caption="表3　半期別・申請方法別の受付件数" scrollable cell-border="all">
        <thead>
          <tr>
            <th scope="col" rowspan="2">区分</th>
            <th scope="col" rowspan="2">窓口名</th>
            <th scope="colgroup" colspan="2">上半期</th>
            <th scope="colgroup" colspan="2">下半期</th>
          </tr>
          <tr>
            <th scope="col">窓口</th>
            <th scope="col">オンライン</th>
            <th scope="col">窓口</th>
            <th scope="col">オンライン</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="rowgroup" rowspan="2">住民登録</th>
            <th scope="row">本庁舎</th>
            <td>420</td>
            <td>680</td>
            <td>390</td>
            <td>740</td>
          </tr>
          <tr>
            <th scope="row">支所計</th>
            <td>210</td>
            <td>310</td>
            <td>195</td>
            <td>355</td>
          </tr>
        </tbody>
      </DadsTable>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">行選択・ソート可能</h2>
      <DadsTable
        caption="表4　月別のオンライン申請実績"
        scrollable
        selectable
        highlight-rows
        cell-border="bottom"
      >
        <thead>
          <tr>
            <th scope="col">
              <DadsCheckbox
                label=""
                aria-label="すべての行を選択"
                :model-value="allSelected"
                :indeterminate="indeterminate"
                @update:model-value="toggleAll"
              />
            </th>
            <th scope="col">対象月</th>
            <TableSortHeader
              label="受付件数"
              :direction="sort?.column === 'count' ? sort.direction : undefined"
              @sort="toggleSort('count')"
            />
            <TableSortHeader
              label="オンライン率"
              :direction="sort?.column === 'onlineRate' ? sort.direction : undefined"
              @sort="toggleSort('onlineRate')"
            />
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in sortedStats" :key="row.id">
            <td>
              <DadsCheckbox
                label=""
                :aria-label="row.month"
                :model-value="selectedIds.has(row.id)"
                @update:model-value="(checked) => toggleRow(row.id, checked)"
              />
            </td>
            <th scope="row">{{ row.month }}</th>
            <td>{{ row.count.toLocaleString('ja-JP') }}件</td>
            <td>{{ row.onlineRate }}%</td>
          </tr>
        </tbody>
      </DadsTable>
      <p role="status">選択中：{{ selectedIds.size }}件</p>
    </section>
  </div>
</template>
