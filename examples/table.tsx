import { Checkbox } from '@dads-ui/react/checkbox';
import { Table } from '@dads-ui/react/table';

export default function TableExample() {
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
        selectable
        highlightRows
        cellBorder="all"
        className="w-full"
      >
        <thead>
          <tr>
            <th scope="col">選択</th>
            <th scope="col">受付窓口</th>
            <th scope="col">合計</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <Checkbox label="市民センター" />
            </td>
            <th scope="row">市民センター</th>
            <td>27件</td>
          </tr>
          <tr>
            <td>
              <Checkbox label="地域会館" />
            </td>
            <th scope="row">地域会館</th>
            <td>17件</td>
          </tr>
        </tbody>
      </Table>
    </>
  );
}
