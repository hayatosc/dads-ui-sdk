<script setup lang="ts">
import { computed, shallowRef } from 'vue';
import DadsCheckbox from '@dads-ui/vue/checkbox';
import MenuListBox, { MenuListBoxItem } from '@dads-ui/vue/menu-list-box';
import DadsTable, { TableSortHeader, type TableSortDirection } from '@dads-ui/vue/table';

const desks = [
  { id: 'center', name: '市民センター', morning: 12, afternoon: 15, total: 27 },
  { id: 'hall', name: '地域会館', morning: 8, afternoon: 9, total: 17 },
];
const morningTotal = desks.reduce((total, desk) => total + desk.morning, 0);
const afternoonTotal = desks.reduce((total, desk) => total + desk.afternoon, 0);
const columns = { morning: '午前', total: '合計' } as const;
type Column = keyof typeof columns;
const selected = shallowRef<ReadonlySet<string>>(new Set());
const sort = shallowRef<{ column: Column; direction: TableSortDirection }>();
const all = computed(() => selected.value.size === desks.length);
const rows = computed(() => {
  const order = sort.value;
  return order
    ? desks.toSorted(
        (a, b) => (a[order.column] - b[order.column]) * (order.direction === 'ascending' ? 1 : -1),
      )
    : desks;
});

function sortBy(column: Column) {
  const previous = sort.value;
  sort.value = {
    column,
    direction:
      previous?.column === column && previous.direction === 'ascending'
        ? 'descending'
        : 'ascending',
  };
}

function updateSelection(id: string, checked: boolean) {
  const next = new Set(selected.value);
  if (checked) next.add(id);
  else next.delete(id);
  selected.value = next;
}

function selectAll(checked: boolean) {
  selected.value = new Set(checked ? desks.map(({ id }) => id) : []);
}
</script>

<template>
  <DadsTable
    caption="表1　相談窓口の受付件数"
    scrollable
    striped
    cell-border="bottom"
    class="w-full min-w-[40rem]"
  >
    <thead>
      <tr>
        <th scope="col">受付窓口</th>
        <th scope="col">午前</th>
        <th scope="col">午後</th>
        <th scope="col">合計</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="desk in desks" :key="desk.name">
        <th scope="row">{{ desk.name }}</th>
        <td>{{ desk.morning }}件</td>
        <td>{{ desk.afternoon }}件</td>
        <td>{{ desk.morning + desk.afternoon }}件</td>
      </tr>
    </tbody>
    <tfoot>
      <tr>
        <th scope="row">全窓口</th>
        <td>{{ morningTotal }}件</td>
        <td>{{ afternoonTotal }}件</td>
        <td>{{ morningTotal + afternoonTotal }}件</td>
      </tr>
    </tfoot>
  </DadsTable>
  <DadsTable
    caption="表2　確認する受付窓口"
    scrollable
    selectable
    highlight-rows
    cell-border="all"
    class="w-full"
  >
    <thead>
      <tr>
        <th scope="col">
          <DadsCheckbox
            label="すべての行を選択"
            :model-value="all"
            :indeterminate="!all && selected.size > 0"
            @update:model-value="selectAll"
          >
            <template #label><span class="sr-only">すべての行を選択</span></template>
          </DadsCheckbox>
        </th>
        <th scope="col">受付窓口</th>
        <TableSortHeader
          :label="columns.morning"
          :direction="sort?.column === 'morning' ? sort.direction : undefined"
          @sort="sortBy('morning')"
        />
        <TableSortHeader
          :label="columns.total"
          :direction="sort?.column === 'total' ? sort.direction : undefined"
          @sort="sortBy('total')"
        >
          <template #actions>
            <MenuListBox label="合計列のメニュー" align="end" icon-only>
              <template #icon>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <circle cx="12" cy="4.5" r="1.5" />
                  <circle cx="12" cy="12" r="1.5" />
                  <circle cx="12" cy="19.5" r="1.5" />
                </svg>
              </template>
              <MenuListBoxItem value="reset" @select="sort = undefined"
                >元の表示順に戻す</MenuListBoxItem
              >
            </MenuListBox>
          </template>
        </TableSortHeader>
      </tr>
    </thead>
    <tbody>
      <tr v-for="desk in rows" :key="desk.id">
        <td>
          <DadsCheckbox
            :label="desk.name"
            :model-value="selected.has(desk.id)"
            @update:model-value="(checked) => updateSelection(desk.id, checked)"
          >
            <template #label><span class="sr-only">{{ desk.name }}</span></template>
          </DadsCheckbox>
        </td>
        <th scope="row">{{ desk.name }}</th>
        <td>{{ desk.morning }}件</td>
        <td>{{ desk.total }}件</td>
      </tr>
    </tbody>
  </DadsTable>
  <p role="status" class="sr-only">
    {{
      sort
        ? `${columns[sort.column]}を${sort.direction === 'ascending' ? '昇順' : '降順'}で表示`
        : '元の表示順'
    }}
  </p>
</template>
