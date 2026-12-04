'use client';

import { useState } from 'react';
import { Table, TableSortHeader } from '@dads-ui/react/table';
import type { TableSortDirection } from '@dads-ui/react/table';
import {
  TableControl,
  TableControlPageSize,
  TableControlPagination,
  TableControlSearch,
} from '@dads-ui/react/table-control';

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

type SortColumn = 'name' | 'days';

export default function TableControlDemo() {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(3);
  const [sort, setSort] = useState<{ column: SortColumn; direction: TableSortDirection }>();

  const filtered = procedures.filter(
    ({ name, desk }) => name.includes(query) || desk.includes(query),
  );
  const sorted = sort
    ? filtered.toSorted((a, b) => {
        const direction = sort.direction === 'ascending' ? 1 : -1;
        if (sort.column === 'days') return (a.days - b.days) * direction;
        return a.name.localeCompare(b.name, 'ja') * direction;
      })
    : filtered;
  const pageCount = Math.ceil(sorted.length / pageSize);
  const currentPage = pageCount === 0 ? 1 : Math.min(page, pageCount);
  const visibleRows = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  function toggleSort(column: SortColumn) {
    setSort((prev) => ({
      column,
      direction:
        prev?.column === column && prev.direction === 'ascending' ? 'descending' : 'ascending',
    }));
    setPage(1);
  }

  return (
    <TableControl
      search={
        <TableControlSearch
          label="手続名または担当窓口で検索"
          resultCount={sorted.length}
          onSearch={(value) => {
            setQuery(value);
            setPage(1);
          }}
        />
      }
      pagination={
        <TableControlPagination
          label="行政手続き一覧のページ"
          page={currentPage}
          pageCount={pageCount}
          onPageChange={setPage}
        />
      }
      pageSize={
        <TableControlPageSize
          options={[3, 5, 8]}
          value={pageSize}
          onValueChange={(value) => {
            setPageSize(value);
            setPage(1);
          }}
        />
      }
    >
      <Table caption="行政手続き・担当窓口一覧" scrollable highlightRows cellBorder="bottom">
        <thead>
          <tr>
            <TableSortHeader
              label="手続名"
              direction={sort?.column === 'name' ? sort.direction : undefined}
              onSort={() => toggleSort('name')}
            />
            <th scope="col">担当窓口</th>
            <TableSortHeader
              label="標準処理日数"
              direction={sort?.column === 'days' ? sort.direction : undefined}
              onSort={() => toggleSort('days')}
            />
          </tr>
        </thead>
        <tbody>
          {visibleRows.map(({ id, name, desk, days }) => (
            <tr key={id}>
              <td>{name}</td>
              <td>{desk}</td>
              <td>{days}日以内</td>
            </tr>
          ))}
          {visibleRows.length === 0 && (
            <tr>
              <td colSpan={3}>条件に一致する手続きはありません。</td>
            </tr>
          )}
        </tbody>
      </Table>
    </TableControl>
  );
}
