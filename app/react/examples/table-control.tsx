'use client';

import { useState } from 'react';
import {
  TableControl,
  TableControlPageSize,
  TableControlPagination,
  TableControlSearch,
} from '@dads-ui/react/table-control';

const services = [
  { name: '住民票の写し', desk: '市民窓口' },
  { name: '納税証明書', desk: '税務窓口' },
  { name: '印鑑登録証明書', desk: '市民窓口' },
  { name: '保育所の入所申請', desk: '子育て窓口' },
  { name: '戸籍証明書', desk: '市民窓口' },
  { name: '児童手当', desk: '子育て窓口' },
];

export default function TableControlExample() {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(2);
  const matches = services.filter(({ name, desk }) => name.includes(query) || desk.includes(query));
  const rows = matches.slice((page - 1) * size, page * size);
  const csv = ['手続名,担当窓口', ...matches.map(({ name, desk }) => `${name},${desk}`)].join(
    '\r\n',
  );
  return (
    <TableControl
      search={
        <TableControlSearch
          label="手続名または担当窓口"
          resultCount={matches.length}
          onSearch={(value) => {
            setQuery(value);
            setPage(1);
          }}
        />
      }
      actions={
        <a
          className="rounded-lg border px-4 py-2 font-bold"
          download="手続一覧.csv"
          href={`data:text/csv;charset=utf-8,${encodeURIComponent('\uFEFF' + csv)}`}
        >
          CSVダウンロード
        </a>
      }
      pagination={
        <TableControlPagination
          page={page}
          pageCount={Math.ceil(matches.length / size)}
          onPageChange={setPage}
        />
      }
      pageSize={
        <TableControlPageSize
          options={[2, 4, 6]}
          value={size}
          onValueChange={(value) => {
            setSize(value);
            setPage(1);
          }}
        />
      }
    >
      <table className="w-full border-collapse text-start dads-in-td:border-b dads-in-td:p-3 dads-in-th:p-3">
        <caption className="pb-2 text-start text-xl font-bold">手続別の担当窓口一覧</caption>
        <thead className="bg-(--color-neutral-solid-gray-100)">
          <tr>
            <th scope="col">手続名</th>
            <th scope="col">担当窓口</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ name, desk }) => (
            <tr key={name}>
              <td>{name}</td>
              <td>{desk}</td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={2}>該当する手続はありません。</td>
            </tr>
          )}
        </tbody>
      </table>
    </TableControl>
  );
}
