<script setup lang="ts">
import { computed, shallowRef } from 'vue';
import { TableControlPageSize, TableControlPagination } from '@dads-ui/vue/table-control';

const props = defineProps<{ rows: readonly string[]; loading?: boolean }>();
const emit = defineEmits<{ pageUpdate: [page: number]; select: [size: number] }>();
const page = shallowRef(3);
const visibleRows = computed(() => props.rows.slice(page.value - 1, page.value));
</script>

<template>
  <p>Page model: {{ page }}</p>
  <table>
    <caption>
      Requests
    </caption>
    <tbody>
      <tr v-for="row in visibleRows" :key="row">
        <td>{{ row }}</td>
      </tr>
    </tbody>
  </table>
  <TableControlPagination
    v-model:page="page"
    :page-count="rows.length"
    @update:page="emit('pageUpdate', $event)"
  />
  <TableControlPageSize
    :options="[2, 4]"
    :size="2"
    :disabled="loading"
    @select="emit('select', $event)"
  />
</template>
