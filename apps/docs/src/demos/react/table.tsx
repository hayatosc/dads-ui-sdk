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

const morningTotal = receptionDesks.reduce((sum, desk) => sum + desk.morning, 0);
const afternoonTotal = receptionDesks.reduce((sum, desk) => sum + desk.afternoon, 0);

const printableDocs = [
  { id: 'move-in', name: '転入届', category: '住民登録', pages: '2ページ' },
  { id: 'resident', name: '住民票の写し請求書', category: '証明書交付', pages: '1ページ' },
  { id: 'seal', name: '印鑑登録申請書', category: '印鑑登録', pages: '1ページ' },
] as const;

const monthlyStats = [
  { id: 'apr', month: '4月', count: 1420, onlineRate: 68 },
  { id: 'may', month: '5月', count: 1180, onlineRate: 72 },
  { id: 'jun', month: '6月', count: 1560, onlineRate: 75 },
  { id: 'jul', month: '7月', count: 1290, onlineRate: 71 },
] as const;

type SortColumn = 'count' | 'onlineRate';
const sortColumnLabels: Record<SortColumn, string> = {
  count: '受付件数',
  onlineRate: 'オンライン率',
};

export default function TableDemo() {
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(() => new Set(['move-in']));
  const [sort, setSort] = useState<{ column: SortColumn; direction: TableSortDirection }>();

  const allSelected = selectedIds.size === printableDocs.length;
  const indeterminate = selectedIds.size > 0 && !allSelected;

  const sortedStats = sort
    ? monthlyStats.toSorted(
        (a, b) => (a[sort.column] - b[sort.column]) * (sort.direction === 'ascending' ? 1 : -1),
      )
    : monthlyStats;

  function toggleAll(checked: boolean) {
    setSelectedIds(new Set(checked ? printableDocs.map((doc) => doc.id) : []));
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
        <h2 className="text-base font-bold text-dads-gray-800">
          キャプション付き・1行目見出し（基本）
        </h2>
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
                <td>{desk.name}</td>
                <td>{desk.morning}件</td>
                <td>{desk.afternoon}件</td>
                <td>{desk.morning + desk.afternoon}件</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">全窓口</th>
              <td>{morningTotal}件</td>
              <td>{afternoonTotal}件</td>
              <td>{morningTotal + afternoonTotal}件</td>
            </tr>
          </tfoot>
        </Table>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">1列目見出し</h2>
        <Table cellBorder="bottom">
          <tbody>
            <tr>
              <th scope="row">開庁日</th>
              <td>月曜〜金曜</td>
            </tr>
            <tr>
              <th scope="row">受付時間</th>
              <td>8:30〜17:15</td>
            </tr>
            <tr>
              <th scope="row">休庁日</th>
              <td>土日祝・年末年始</td>
            </tr>
          </tbody>
        </Table>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">1行目・1列目見出し</h2>
        <Table caption="表2　窓口別の取扱業務" scrollable cellBorder="bottom">
          <thead>
            <tr>
              <th scope="col">窓口名</th>
              <th scope="col">住民票</th>
              <th scope="col">戸籍謄本</th>
              <th scope="col">印鑑登録</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">本庁舎1階</th>
              <td>対応</td>
              <td>対応</td>
              <td>対応</td>
            </tr>
            <tr>
              <th scope="row">地域センター</th>
              <td>対応</td>
              <td>対応</td>
              <td>一部対応</td>
            </tr>
            <tr>
              <th scope="row">駅前サービスコーナー</th>
              <td>対応</td>
              <td>非対応</td>
              <td>非対応</td>
            </tr>
          </tbody>
        </Table>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">高密度</h2>
        <Table caption="表3　証明書の手数料一覧" size="dense" scrollable cellBorder="bottom">
          <thead>
            <tr>
              <th scope="col">証明書の種類</th>
              <th scope="col">窓口交付</th>
              <th scope="col">コンビニ交付</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>住民票の写し</td>
              <td>300円</td>
              <td>200円</td>
            </tr>
            <tr>
              <td>印鑑登録証明書</td>
              <td>300円</td>
              <td>200円</td>
            </tr>
            <tr>
              <td>課税・非課税証明書</td>
              <td>300円</td>
              <td>200円</td>
            </tr>
            <tr>
              <td>戸籍全部事項証明書</td>
              <td>450円</td>
              <td>350円</td>
            </tr>
          </tbody>
        </Table>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">罫線：下線のみ</h2>
        <Table caption="表4　下線のみの罫線" scrollable cellBorder="bottom">
          <thead>
            <tr>
              <th scope="col">手続き名</th>
              <th scope="col">担当課</th>
              <th scope="col">標準処理期間</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>転入届</td>
              <td>市民課</td>
              <td>即日</td>
            </tr>
            <tr>
              <td>児童手当認定請求</td>
              <td>子育て支援課</td>
              <td>14日以内</td>
            </tr>
          </tbody>
        </Table>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">罫線：全罫線</h2>
        <Table caption="表5　全罫線の表示" scrollable cellBorder="all">
          <thead>
            <tr>
              <th scope="col">手続き名</th>
              <th scope="col">担当課</th>
              <th scope="col">標準処理期間</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>転入届</td>
              <td>市民課</td>
              <td>即日</td>
            </tr>
            <tr>
              <td>児童手当認定請求</td>
              <td>子育て支援課</td>
              <td>14日以内</td>
            </tr>
          </tbody>
        </Table>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">セル結合</h2>
        <Table caption="表6　半期別・申請方法別の受付件数" scrollable cellBorder="all">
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
        <h2 className="text-base font-bold text-dads-gray-800">ストライプ</h2>
        <Table caption="表7　地域施設の開館時間" scrollable striped cellBorder="bottom">
          <thead>
            <tr>
              <th scope="col">施設名</th>
              <th scope="col">開館時間</th>
              <th scope="col">休館日</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>中央図書館</td>
              <td>9:00〜20:00</td>
              <td>月曜日</td>
            </tr>
            <tr>
              <td>市民文化会館</td>
              <td>9:00〜21:30</td>
              <td>第3火曜日</td>
            </tr>
            <tr>
              <td>総合体育館</td>
              <td>8:30〜21:00</td>
              <td>第2月曜日</td>
            </tr>
            <tr>
              <td>郷土資料館</td>
              <td>9:30〜17:00</td>
              <td>月曜日・祝日</td>
            </tr>
          </tbody>
        </Table>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">行ホバーハイライト</h2>
        <Table caption="表8　電子申請の対象手続き" scrollable highlightRows cellBorder="bottom">
          <thead>
            <tr>
              <th scope="col">手続き名</th>
              <th scope="col">対象者</th>
              <th scope="col">マイナンバーカード</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>転出届</td>
              <td>転出予定の本人・同一世帯員</td>
              <td>必要</td>
            </tr>
            <tr>
              <td>住民票の写し請求</td>
              <td>本人・同一世帯員</td>
              <td>必要</td>
            </tr>
            <tr>
              <td>図書館利用登録</td>
              <td>市内在住・在勤・在学者</td>
              <td>不要</td>
            </tr>
          </tbody>
        </Table>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">行選択可能テーブル</h2>
        <Table
          caption="表9　一括印刷する手続き書類"
          scrollable
          selectable
          highlightRows
          cellBorder="all"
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
              <th scope="col">書類名</th>
              <th scope="col">分類</th>
              <th scope="col">枚数</th>
            </tr>
          </thead>
          <tbody>
            {printableDocs.map((doc) => (
              <tr key={doc.id}>
                <td>
                  <Checkbox
                    label=""
                    aria-label={doc.name}
                    checked={selectedIds.has(doc.id)}
                    onChange={(event) => toggleRow(doc.id, event.currentTarget.checked)}
                  />
                </td>
                <th scope="row">{doc.name}</th>
                <td>{doc.category}</td>
                <td>{doc.pages}</td>
              </tr>
            ))}
          </tbody>
        </Table>
        <p role="status">選択中の書類：{selectedIds.size}件</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">ソート可能見出し</h2>
        <Table
          caption="表10　月別のオンライン申請実績"
          scrollable
          highlightRows
          cellBorder="bottom"
        >
          <thead>
            <tr>
              <th scope="col">対象月</th>
              <TableSortHeader
                label={sortColumnLabels.count}
                direction={sort?.column === 'count' ? sort.direction : undefined}
                onSort={() => toggleSort('count')}
              />
              <TableSortHeader
                label={sortColumnLabels.onlineRate}
                direction={sort?.column === 'onlineRate' ? sort.direction : undefined}
                onSort={() => toggleSort('onlineRate')}
              />
            </tr>
          </thead>
          <tbody>
            {sortedStats.map((row) => (
              <tr key={row.id}>
                <th scope="row">{row.month}</th>
                <td>{row.count.toLocaleString('ja-JP')}件</td>
                <td>{row.onlineRate}%</td>
              </tr>
            ))}
          </tbody>
        </Table>
        <p role="status">
          {sort
            ? `${sortColumnLabels[sort.column]}を${sort.direction === 'ascending' ? '昇順' : '降順'}で表示しています。`
            : '対象月の順で表示しています。'}
        </p>
      </section>
    </div>
  );
}
