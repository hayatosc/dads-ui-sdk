import { useState } from 'react';
import { Checkbox } from '@dads-ui/react/checkbox';
import { MenuListBox, MenuListBoxItem } from '@dads-ui/react/menu-list-box';
import { Table, TableSortHeader, type TableSortDirection } from '@dads-ui/react/table';

const desks = [
  { id: 'center', name: '市民センター', morning: 12, total: 27 },
  { id: 'hall', name: '地域会館', morning: 8, total: 17 },
];
const columns = { morning: '午前', total: '合計' } as const;
type Column = keyof typeof columns;

export default function TableExample() {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [sort, setSort] = useState<{ column: Column; direction: TableSortDirection }>();
  const all = selected.size === desks.length;
  const rows = sort
    ? desks.toSorted(
        (a, b) => (a[sort.column] - b[sort.column]) * (sort.direction === 'ascending' ? 1 : -1),
      )
    : desks;

  function sortBy(column: Column) {
    setSort((previous) => ({
      column,
      direction:
        previous?.column === column && previous.direction === 'ascending'
          ? 'descending'
          : 'ascending',
    }));
  }

  function updateSelection(id: string, checked: boolean) {
    setSelected((previous) => {
      const next = new Set(previous);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  return (
    <>
      <Table
        caption="表1　相談窓口の受付件数"
        scrollable
        striped
        cellBorder="bottom"
        className="w-full min-w-[40rem]"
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
          <tr>
            <th scope="row">市民センター</th>
            <td>12件</td>
            <td>15件</td>
            <td>27件</td>
          </tr>
          <tr>
            <th scope="row">地域会館</th>
            <td>8件</td>
            <td>9件</td>
            <td>17件</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">全窓口</th>
            <td>20件</td>
            <td>24件</td>
            <td>44件</td>
          </tr>
        </tfoot>
      </Table>
      <Table
        caption="表2　確認する受付窓口"
        scrollable
        selectable
        highlightRows
        cellBorder="all"
        className="w-full"
      >
        <thead>
          <tr>
            <th scope="col">
              <Checkbox
                label={<span className="sr-only">すべての行を選択</span>}
                checked={all}
                indeterminate={!all && selected.size > 0}
                onChange={(event) =>
                  setSelected(new Set(event.currentTarget.checked ? desks.map(({ id }) => id) : []))
                }
              />
            </th>
            <th scope="col">受付窓口</th>
            <TableSortHeader
              label={columns.morning}
              direction={sort?.column === 'morning' ? sort.direction : undefined}
              onSort={() => sortBy('morning')}
            />
            <TableSortHeader
              label={columns.total}
              direction={sort?.column === 'total' ? sort.direction : undefined}
              onSort={() => sortBy('total')}
              actions={
                <MenuListBox
                  label="合計列のメニュー"
                  align="end"
                  iconOnly
                  icon={
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                      <circle cx="12" cy="4.5" r="1.5" />
                      <circle cx="12" cy="12" r="1.5" />
                      <circle cx="12" cy="19.5" r="1.5" />
                    </svg>
                  }
                >
                  <MenuListBoxItem value="reset" onSelect={() => setSort(undefined)}>
                    元の表示順に戻す
                  </MenuListBoxItem>
                </MenuListBox>
              }
            />
          </tr>
        </thead>
        <tbody>
          {rows.map(({ id, name, morning, total }) => (
            <tr key={id}>
              <td>
                <Checkbox
                  label={<span className="sr-only">{name}</span>}
                  checked={selected.has(id)}
                  onChange={(event) => updateSelection(id, event.currentTarget.checked)}
                />
              </td>
              <th scope="row">{name}</th>
              <td>{morning}件</td>
              <td>{total}件</td>
            </tr>
          ))}
        </tbody>
      </Table>
      <p role="status" className="sr-only">
        {sort
          ? `${columns[sort.column]}を${sort.direction === 'ascending' ? '昇順' : '降順'}で表示`
          : '元の表示順'}
      </p>
    </>
  );
}
