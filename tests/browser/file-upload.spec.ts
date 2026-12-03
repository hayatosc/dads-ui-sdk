import { expect, test, type Locator, type Page } from '@playwright/test';

const mib = 1024 ** 2;
type Attachment = { name: string; size: number; type: string };
const pdf = (name: string, size = 1): Attachment => ({ name, size, type: 'application/pdf' });
function valid(form: Locator) {
  return form.evaluate((el) => {
    if (!(el instanceof HTMLFormElement)) throw Error('Expected a form');
    return el.checkValidity();
  });
}
async function transfer(page: Page, files: Attachment[]) {
  return page.evaluateHandle((payload) => {
    const data = new DataTransfer();
    for (const file of payload)
      data.items.add(new File([new Uint8Array(file.size)], file.name, { type: file.type }));
    return data;
  }, files);
}
async function drop(page: Page, target: Locator, files: Attachment[]) {
  const dataTransfer = await transfer(page, files);
  try {
    for (const type of ['dragenter', 'dragover', 'drop'])
      await target.dispatchEvent(type, { dataTransfer });
  } finally {
    await dataTransfer.dispose();
  }
}

test('a keyboard chooser and local drop retain good and invalid rows, focus and native submission', async ({
  page,
}) => {
  await page.goto('/?component=file-upload');
  const chooser = page.getByRole('button', { name: '添付資料 ファイルを選択', exact: true });
  const zone = page.locator('fieldset > div:has(> div > p)');
  const preview = page.getByRole('button', { name: '添付内容を確認' });
  await expect(zone).toHaveCSS('padding', '32px');
  await expect(zone).toHaveCSS('border-radius', '8px');
  await chooser.focus();
  const opened = page.waitForEvent('filechooser');
  await chooser.press('Space');
  await (
    await opened
  ).setFiles({ name: 'one.pdf', mimeType: 'application/pdf', buffer: Buffer.from('1') });
  await expect(page.getByRole('status')).toContainText('選択中：1個');
  const dataTransfer = await transfer(page, [
    pdf('two.pdf'),
    { name: 'wrong.txt', type: 'text/plain', size: 1 },
    pdf('big.pdf', 5 * mib + 1),
  ]);
  await zone.dispatchEvent('dragenter', { dataTransfer });
  await expect(zone).toHaveCSS('outline-width', '4px');
  await expect(page.getByText('ここにドロップできます。')).toBeAttached();
  await zone.dispatchEvent('drop', { dataTransfer });
  await dataTransfer.dispose();
  const row = (filename: string) =>
    page
      .getByRole('listitem')
      .filter({ has: page.getByRole('button', { name: `${filename}を解除`, exact: true }) });
  await expect(page.getByRole('status')).toContainText('選択中：4個');
  await expect(row('two.pdf')).not.toHaveAttribute('data-error');
  await expect(row('wrong.txt')).toContainText('指定のファイル形式');
  await expect(row('big.pdf')).toContainText('ファイルサイズは5MB以下');
  await expect(chooser).toHaveAttribute('aria-invalid', 'true');
  await preview.click();
  await expect(chooser).toBeFocused();
  await expect(page.getByText(/確認結果：/)).toHaveCount(0);
  await row('wrong.txt').getByRole('button').press('Enter');
  await expect(row('big.pdf').getByRole('button')).toBeFocused();
  await page.keyboard.press('Space');
  await expect(row('two.pdf').getByRole('button')).toBeFocused();
  await expect(page.getByRole('alert')).toBeEmpty();
  await expect(chooser).not.toHaveAttribute('aria-invalid');
  await preview.click();
  await expect(page.getByText('確認結果：one.pdf、two.pdf')).toBeVisible();
  await row('one.pdf').getByRole('button').press('Enter');
  await expect(row('two.pdf').getByRole('button')).toBeFocused();
  await preview.click();
  await expect(page.getByText('確認結果：two.pdf')).toBeVisible();
  await row('two.pdf').getByRole('button').press('Enter');
  await expect(chooser).toBeFocused();
});

test('limits are inclusive, apply across batches and recover after the offending extra file is removed', async ({
  page,
}) => {
  await page.goto('/?component=file-upload');
  const area = page.locator('fieldset > div:has(> div > p)');
  const form = page.locator('form');
  const alert = page.getByRole('alert');
  await drop(page, area, [
    pdf('1.pdf', 3 * mib),
    pdf('2.pdf', 3 * mib),
    pdf('3.pdf', 2 * mib),
    pdf('4.pdf', mib),
    pdf('5.pdf', mib),
  ]);
  await expect(alert).toBeEmpty();
  expect(await valid(form)).toBe(true);
  await drop(page, area, [pdf('extra.pdf')]);
  await expect(alert).toContainText('5件まで');
  await expect(alert).toContainText('合計は10MB以下');
  expect(await valid(form)).toBe(false);
  await page.getByRole('button', { name: 'extra.pdfを解除' }).press('Enter');
  await expect(alert).toBeEmpty();
  expect(await valid(form)).toBe(true);
  await page.getByRole('button', { name: '添付内容を確認' }).press('Enter');
  await expect(page.getByText('確認結果：1.pdf、2.pdf、3.pdf、4.pdf、5.pdf')).toBeVisible();
});

test('whole-window drops are opt-in and exclusive, without intercepting text or drops after uncheck', async ({
  page,
}) => {
  await page.goto('/?component=file-upload.fixture');
  const first = page.getByRole('group', { name: '主資料' });
  const second = page.getByRole('group', { name: '補足資料' });
  const outside = page.getByRole('heading', { level: 1 });
  const overlay = page.locator('div[aria-hidden="true"]:has(> div > span + span)');
  await drop(page, outside, [pdf('ignored.pdf')]);
  await expect(first.getByRole('listitem')).toHaveCount(0);
  await first.getByRole('checkbox').press('Space');
  await second.getByRole('checkbox').press('Space');
  await expect(first.getByRole('checkbox')).not.toBeChecked();
  await expect(second.getByRole('checkbox')).toBeChecked();
  const textIgnored = await outside.evaluate((el) => {
    const data = new DataTransfer();
    data.setData('text/plain', 'no file');
    return el.dispatchEvent(
      new DragEvent('drop', { cancelable: true, bubbles: true, dataTransfer: data }),
    );
  });
  expect(textIgnored).toBe(true);
  const dataTransfer = await transfer(page, [pdf('outside.pdf')]);
  await outside.dispatchEvent('dragenter', { dataTransfer });
  await expect(overlay).toBeVisible();
  await overlay.dispatchEvent('drop', { dataTransfer });
  await dataTransfer.dispose();
  await expect(overlay).toHaveCount(0);
  await expect(first.getByRole('listitem')).toHaveCount(0);
  await expect(second.getByRole('button', { name: 'outside.pdfを解除' })).toBeVisible();
  await second.getByRole('checkbox').press('Space');
  await drop(page, outside, [pdf('still-ignored.pdf')]);
  await expect(second.getByRole('listitem')).toHaveCount(1);
});

test('without a drop zone a required single attachment can replace a stored ID and reset the form', async ({
  page,
}) => {
  await page.goto('/?component=file-upload.fixture');
  const group = page.getByRole('group', { name: '差し替え書類（必須）' });
  const form = page.locator('form').filter({ has: group });
  const chooser = group.getByRole('button', { name: /ファイルを選択/ });
  await expect(group.getByRole('button', { name: 'stored.pdfを解除' })).toBeVisible();
  await expect(group.getByRole('checkbox')).toHaveCount(0);
  await expect(group.locator('fieldset > div:has(> div > p)')).toHaveCount(0);
  const existing = () =>
    form.evaluate((el) => {
      if (!(el instanceof HTMLFormElement)) throw Error('Expected a form');
      return new FormData(el).getAll('stored-id');
    });
  expect(await existing()).toEqual(['old-id']);
  await group.getByRole('button', { name: 'stored.pdfを解除' }).press('Enter');
  await expect(chooser).toBeFocused();
  await expect(chooser).toHaveAttribute('required');
  expect(await valid(form)).toBe(false);
  await chooser.setInputFiles({
    name: 'new.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('data'),
  });
  await expect(group.getByRole('button', { name: 'new.pdfを解除' })).toBeVisible();
  expect(await valid(form)).toBe(true);
  expect(await existing()).toEqual([]);
  await form.getByRole('button', { name: '差し替えを取り消す' }).press('Enter');
  await expect(group.getByRole('button', { name: 'stored.pdfを解除' })).toBeVisible();
  expect(await existing()).toEqual(['old-id']);
});

test('ancestor fieldset blocks drops and chooser changes without retaining files', async ({
  page,
}) => {
  await page.goto('/?component=form-validity-fixture');
  const chooser = page.getByRole('button', { name: '添付資料 ファイルを選択' });
  await expect(chooser).toBeDisabled();
  const zone = page.locator('fieldset > div:has(> div > p)');
  const dataTransfer = await transfer(page, [pdf('blocked.pdf')]);
  await zone.dispatchEvent('dragenter', { dataTransfer });
  await expect(zone).not.toHaveAttribute('data-dragover');
  await zone.dispatchEvent('drop', { dataTransfer });
  await dataTransfer.dispose();
  // A chooser opened before disabling the fieldset may deliver a late change.
  await chooser.setInputFiles({
    name: 'late.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('text'),
  });
  await page
    .locator('fieldset[disabled]')
    .evaluate((fieldset) => fieldset.removeAttribute('disabled'));
  await expect(chooser).toBeEnabled();
  await expect(page.getByText('添付の変更：0回')).toBeVisible();
  await expect(page.getByText('ファイルが選択されていません。')).toBeVisible();
  expect(
    await page.$eval('form', (form) =>
      new FormData(form).getAll('documents').filter((value) => value instanceof File && value.name),
    ),
  ).toEqual([]);
});
