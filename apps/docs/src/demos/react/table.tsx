'use client';

import { useState } from 'react';
import { Checkbox } from '@dads-ui/react/checkbox';
import { Table, TableSortHeader } from '@dads-ui/react/table';
import type { TableSortDirection } from '@dads-ui/react/table';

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

export default function TableDemo() {
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(() => new Set(['apr']));
  const [sort, setSort] = useState<{ column: SortColumn; direction: TableSortDirection }>();

  const allSelected = selectedIds.size === monthlyStats.length;
  const indeterminate = selectedIds.size > 0 && !allSelected;
  const sortedStats = sort
    ? monthlyStats.toSorted(
        (a, b) => (a[sort.column] - b[sort.column]) * (sort.direction === 'ascending' ? 1 : -1),
      )
    : monthlyStats;

  function toggleAll(checked: boolean) {
    setSelectedIds(new Set(checked ? monthlyStats.map((row) => row.id) : []));
  }

  function toggleRow(id: string, checked: boolean) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function toggleSort(column: SortColumn) {
    setSort((prev) => ({
      column,
      direction:
        prev?.column === column && prev.direction === 'ascending' ? 'descending' : 'ascending',
    }));
  }

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">基本</h2>
        <Table caption="表1　相談窓口の受付件数" scrollable cellBorder="bottom">
          <thead>
            <tr>
              <th scope="col">受付窓口</th>
              <th scope="col">午前</th>
              <th scope="col">午後</th>
              <th scope="col">合計</th>
            </tr>
          </thead>
          <tbody>
            {receptionDesks.map((desk) => (
              <tr key={desk.id}>
                <th scope="row">{desk.name}</th>
                <td>{desk.morning}件</td>
                <td>{desk.afternoon}件</td>
                <td>{desk.morning + desk.afternoon}件</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">高密度・全罫線・ストライプ</h2>
        <Table
          caption="表2　証明書の手数料一覧"
          size="dense"
          scrollable
          striped
          highlightRows
          cellBorder="all"
        >
          <thead>
            <tr>
              <th scope="col">証明書の種類</th>
              <th scope="col">窓口交付</th>
              <th scope="col">コンビニ交付</th>
            </tr>
          </thead>
          <tbody>
            {certificateFees.map((fee) => (
              <tr key={fee.name}>
                <td>{fee.name}</td>
                <td>{fee.counter}</td>
                <td>{fee.convenience}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">セル結合</h2>
        <Table caption="表3　半期別・申請方法別の受付件数" scrollable cellBorder="all">
          <thead>
            <tr>
              <th scope="col" rowSpan={2}>
                区分
              </th>
              <th scope="col" rowSpan={2}>
                窓口名
              </th>
              <th scope="colgroup" colSpan={2}>
                上半期
              </th>
              <th scope="colgroup" colSpan={2}>
                下半期
              </th>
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
              <th scope="rowgroup" rowSpan={2}>
                住民登録
              </th>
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
        </Table>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">行選択・ソート可能</h2>
        <Table
          caption="表4　月別のオンライン申請実績"
          scrollable
          selectable
          highlightRows
          cellBorder="bottom"
        >
          <thead>
            <tr>
              <th scope="col">
                <Checkbox
                  label=""
                  aria-label="すべての行を選択"
                  checked={allSelected}
                  indeterminate={indeterminate}
                  onChange={(event) => toggleAll(event.currentTarget.checked)}
                />
              </th>
              <th scope="col">対象月</th>
              <TableSortHeader
                label="受付件数"
                direction={sort?.column === 'count' ? sort.direction : undefined}
                onSort={() => toggleSort('count')}
              />
              <TableSortHeader
                label="オンライン率"
                direction={sort?.column === 'onlineRate' ? sort.direction : undefined}
                onSort={() => toggleSort('onlineRate')}
              />
            </tr>
          </thead>
          <tbody>
            {sortedStats.map((row) => (
              <tr key={row.id}>
                <td>
                  <Checkbox
                    label=""
                    aria-label={row.month}
                    checked={selectedIds.has(row.id)}
                    onChange={(event) => toggleRow(row.id, event.currentTarget.checked)}
                  />
                </td>
                <th scope="row">{row.month}</th>
                <td>{row.count.toLocaleString('ja-JP')}件</td>
                <td>{row.onlineRate}%</td>
              </tr>
            ))}
          </tbody>
        </Table>
        <p role="status">選択中：{selectedIds.size}件</p>
      </section>
    </div>
  );
}
