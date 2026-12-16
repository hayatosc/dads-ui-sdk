import { TableControlPagination } from '@dads-ui/react/table-control';
import { useState } from 'react';
import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import TableControlExample from '../../apps/docs/src/examples/react/table-control';

test('page navigation and page size change the actual displayed rows', async () => {
  const screen = await render(<TableControlExample />);
  const table = screen.getByRole('table', { name: '手続別の担当窓口一覧' });
  const pager = screen.getByRole('navigation', { name: '一覧のページ' });
  const previous = pager.getByRole('button', { name: '前のページ' });
  const next = pager.getByRole('button', { name: '次のページ' });
  await expect.element(previous).toBeDisabled();
  await expect.element(next).toHaveStyle({ width: '44px', borderRadius: '50%' });
  expect(table.getByRole('row').elements()).toHaveLength(3);
  await expect.element(table.getByRole('cell', { name: '住民票の写し' })).toBeVisible();
  next.element().focus();
  await userEvent.keyboard('{Enter}');
  await expect.element(pager).toHaveTextContent('2 / 3');
  await expect.element(table.getByRole('cell', { name: '印鑑登録証明書' })).toBeVisible();
  await next.click();
  await expect.element(table.getByRole('cell', { name: '児童手当' })).toBeVisible();
  await expect.element(next).toBeDisabled();
  const size = screen
    .getByRole('group', { name: '1ページあたりの表示件数' })
    .getByRole('button', { name: '4件' });
  await size.click();
  await expect.element(size).toHaveAttribute('aria-pressed', 'true');
  await expect.element(previous).toBeDisabled();
  await expect.element(pager).toHaveTextContent('1 / 2');
  expect(table.getByRole('row').elements()).toHaveLength(5);
});

test('submitted keywords filter all rows; reset recovers an empty search', async () => {
  const screen = await render(<TableControlExample />);
  const search = screen.getByRole('searchbox', { name: '手続名または担当窓口' });
  const submit = screen.getByRole('button', { name: '検索', exact: true });
  await expect.element(submit).toHaveStyle({ backgroundColor: 'rgb(0, 23, 193)' });
  const table = screen.getByRole('table');
  await screen.getByRole('button', { name: '次のページ' }).click();
  await search.fill('市民窓口');
  await expect.element(screen.getByRole('status')).toHaveTextContent('6 件');
  await userEvent.keyboard('{Enter}');
  await expect.element(screen.getByRole('status')).toHaveTextContent('3 件');
  await expect.element(screen.getByRole('button', { name: '前のページ' })).toBeDisabled();
  expect(table.getByRole('cell', { name: '市民窓口' }).elements()).toHaveLength(2);
  expect(table.getByRole('cell', { name: '税務窓口' }).elements()).toHaveLength(0);
  await screen.getByRole('button', { name: '次のページ' }).click();
  await expect.element(table.getByRole('cell', { name: '戸籍証明書' })).toBeVisible();
  expect(table.getByRole('row').elements()).toHaveLength(2);
  const exportLink = screen.getByRole('link', { name: 'CSVダウンロード' });
  await expect.element(exportLink).toHaveAttribute('download', '手続一覧.csv');
  const csv = decodeURIComponent(exportLink.element().getAttribute('href') ?? '');
  expect(csv).toContain('戸籍証明書,市民窓口');
  expect(csv).not.toContain('納税証明書');
  await search.fill('見つからない手続');
  await submit.click();
  await expect.element(screen.getByRole('status')).toHaveTextContent('0 件');
  const pager = screen.getByRole('navigation', { name: '一覧のページ' });
  await expect.element(pager).toHaveTextContent('0 / 0');
  await expect.element(pager.getByRole('button', { name: '前のページ' })).toBeDisabled();
  await expect
    .element(table.getByRole('cell', { name: '該当する手続はありません。' }))
    .toBeVisible();
  await expect.element(screen.getByRole('button', { name: '次のページ' })).toBeDisabled();
  await screen.getByRole('button', { name: 'リセット' }).click();
  await expect.element(search).toHaveValue('');
  await expect.element(screen.getByRole('status')).toHaveTextContent('6 件');
  await expect.element(table.getByRole('cell', { name: '納税証明書' })).toBeVisible();
});

test('a page beyond a shrunk page count moves the owner back into range', async () => {
  const pages: number[] = [];
  function Owner({ pageCount }: { pageCount: number }) {
    const [page, setPage] = useState(5);
    return (
      <TableControlPagination
        page={page}
        pageCount={pageCount}
        onPageChange={(next) => {
          pages.push(next);
          setPage(next);
        }}
      />
    );
  }
  const screen = await render(<Owner pageCount={3} />);
  const status = screen.getByRole('navigation', { name: '一覧のページ' });
  await expect.element(status).toHaveTextContent('3 / 3');
  expect(pages).toEqual([3]);
  await screen.getByRole('button', { name: '前のページ' }).click();
  await expect.element(status).toHaveTextContent('2 / 3');
  // An empty result keeps the owner's page; there is nothing to move back to.
  await screen.rerender(<Owner pageCount={0} />);
  await expect.element(status).toHaveTextContent('0 / 0');
  expect(pages).toEqual([3, 2]);
});
