<script setup lang="ts">
import DadsCheckbox from '@dads-ui/vue/checkbox';
import DadsTable from '@dads-ui/vue/table';

const desks = [
  { name: '市民センター', morning: 12, afternoon: 15 },
  { name: '地域会館', morning: 8, afternoon: 9 },
];
const morningTotal = desks.reduce((total, desk) => total + desk.morning, 0);
const afternoonTotal = desks.reduce((total, desk) => total + desk.afternoon, 0);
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
    selectable
    highlight-rows
    cell-border="all"
    class="w-full"
  >
    <thead>
      <tr>
        <th scope="col">選択</th>
        <th scope="col">受付窓口</th>
        <th scope="col">合計</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="desk in desks" :key="desk.name">
        <td><DadsCheckbox :label="desk.name" /></td>
        <th scope="row">{{ desk.name }}</th>
        <td>{{ desk.morning + desk.afternoon }}件</td>
      </tr>
    </tbody>
  </DadsTable>
</template>
