import { expect, test } from '@playwright/test';

test('page navigation and page size change the actual displayed rows', async ({ page }) => {
  await page.goto('/?component=table-control');
  const table = page.getByRole('table', { name: '手続別の担当窓口一覧' });
  const pager = page.getByRole('navigation', { name: '一覧のページ' });
  const previous = pager.getByRole('button', { name: '前のページ' });
  const next = pager.getByRole('button', { name: '次のページ' });
  await expect(previous).toBeDisabled();
  await expect(next).toHaveCSS('width', '44px');
  await expect(next).toHaveCSS('border-radius', '50%');
  await expect(table.getByRole('row')).toHaveCount(3);
  await expect(table.getByRole('cell', { name: '住民票の写し' })).toBeVisible();
  await next.focus();
  await page.keyboard.press('Enter');
  await expect(pager).toContainText('2 / 3');
  await expect(table.getByRole('cell', { name: '印鑑登録証明書' })).toBeVisible();
  await next.click();
  await expect(table.getByRole('cell', { name: '児童手当' })).toBeVisible();
  await expect(next).toBeDisabled();
  const size = page
    .getByRole('group', { name: '1ページあたりの表示件数' })
    .getByRole('button', { name: '4件' });
  await size.click();
  await expect(size).toHaveAttribute('aria-pressed', 'true');
  await expect(previous).toBeDisabled();
  await expect(pager).toContainText('1 / 2');
  await expect(table.getByRole('row')).toHaveCount(5);
});

test('submitted keywords filter all rows; reset recovers an empty search', async ({ page }) => {
  await page.goto('/?component=table-control');
  const search = page.getByRole('searchbox', { name: '手続名または担当窓口' });
  const submit = page.getByRole('button', { name: '検索', exact: true });
  await expect(submit).toHaveCSS('background-color', 'rgb(0, 23, 193)');
  const table = page.getByRole('table');
  await page.getByRole('button', { name: '次のページ' }).click();
  await search.fill('市民窓口');
  await expect(page.getByRole('status')).toHaveText('6 件');
  await search.press('Enter');
  await expect(page.getByRole('status')).toHaveText('3 件');
  await expect(page.getByRole('button', { name: '前のページ' })).toBeDisabled();
  await expect(table.getByRole('cell', { name: '市民窓口' })).toHaveCount(2);
  await expect(table.getByRole('cell', { name: '税務窓口' })).toHaveCount(0);
  await page.getByRole('button', { name: '次のページ' }).click();
  await expect(table.getByRole('cell', { name: '戸籍証明書' })).toBeVisible();
  await expect(table.getByRole('row')).toHaveCount(2);
  const exportLink = page.getByRole('link', { name: 'CSVダウンロード' });
  const [download] = await Promise.all([page.waitForEvent('download'), exportLink.click()]);
  expect(download.suggestedFilename()).toBe('手続一覧.csv');
  const csv = decodeURIComponent((await exportLink.getAttribute('href')) ?? '');
  expect(csv).toContain('戸籍証明書,市民窓口');
  expect(csv).not.toContain('納税証明書');
  await search.fill('見つからない手続');
  await submit.click();
  await expect(page.getByRole('status')).toHaveText('0 件');
  const pager = page.getByRole('navigation', { name: '一覧のページ' });
  await expect(pager).toContainText('0 / 0');
  await expect(pager.getByRole('button', { name: '前のページ' })).toBeDisabled();
  await expect(table.getByRole('cell', { name: '該当する手続はありません。' })).toBeVisible();
  await expect(page.getByRole('button', { name: '次のページ' })).toBeDisabled();
  await page.getByRole('button', { name: 'リセット' }).click();
  await expect(search).toHaveValue('');
  await expect(page.getByRole('status')).toHaveText('6 件');
  await expect(table.getByRole('cell', { name: '納税証明書' })).toBeVisible();
});
