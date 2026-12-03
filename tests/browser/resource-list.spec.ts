import { expect, test } from '@playwright/test';

for (const route of ['/', '/vue/']) {
  test(`preserves the resource label margin reset on ${route}`, async ({ page }) => {
    await page.goto(`${route}?component=resource-list`);
    await expect(page.getByText('ガイド', { exact: true })).toHaveCSS('margin-top', '0px');
  });
}

test('keeps resource navigation, row selection, and disabled resources distinct', async ({
  page,
}) => {
  await page.goto('/?component=resource-list');
  const guides = page.getByRole('list', { name: '資料一覧' });
  await expect(guides.getByRole('heading', { name: '手続きの流れ', level: 3 })).toBeVisible();
  const link = guides.getByRole('link', { name: /手続きの流れ/ });
  await expect(link).toHaveAccessibleName(/手続きの流れ.*ガイド.*転入時の手順/);
  await link.press('Enter');
  await expect(page).toHaveURL(/#procedure$/);
  const materials = page.getByRole('group', { name: '印刷する資料' });
  const check = materials.getByRole('checkbox', { name: '持ち物チェックリスト' });
  const row = materials
    .getByRole('listitem')
    .filter({ has: page.getByRole('checkbox', { name: '持ち物チェックリスト' }) });
  await expect(check).toHaveAccessibleDescription('必要な書類を一覧にしています。');
  await expect(row.getByRole('heading')).toHaveCount(0);
  await expect(row).toHaveCSS('border-radius', '16px');
  await row.click({ position: { x: 80, y: 8 } }); // Outside the padded control label.
  await expect(check).toBeChecked();
  await expect(row).toHaveCSS('background-color', 'rgb(232, 241, 254)');
  await expect(page.getByRole('status')).toHaveText('印刷対象：1件');
  await check.press('Space');
  await expect(check).not.toBeChecked();
  const disabled = materials.getByRole('checkbox', { name: '窓口案内図' });
  await expect(disabled).toBeDisabled();
  await expect(disabled).toHaveAccessibleDescription('改訂中のため選択できません。');
  const disabledRow = materials.getByRole('listitem').filter({ hasText: '窓口案内図' });
  await expect(disabledRow.getByText('改訂中のため選択できません。')).toBeVisible();
  await disabledRow.click({ position: { x: 80, y: 8 } });
  await expect(disabled).not.toBeChecked();
});

test('inline selection responds to the control gutter and title but not supporting text', async ({
  page,
}) => {
  await page.goto('/?component=resource-list');
  const check = page.getByRole('checkbox', { name: '転入届', exact: true });
  const row = page.getByRole('listitem').filter({ has: check });
  await expect(row.getByRole('button', { name: '転入届の詳細を見る' })).toBeVisible();
  await expect(
    row.locator(
      ':is(a[href], button, input) :is(a[href], button, input), label :is(a[href], button)',
    ),
  ).toHaveCount(0);
  await row.getByText('窓口に提出する様式です。').click();
  await expect(check).not.toBeChecked();
  await check.scrollIntoViewIfNeeded();
  const box = await check.boundingBox();
  if (!box) throw new Error('Expected the inline selection control');
  await page.mouse.click(box.x - 8, box.y + box.height / 2);
  await expect(check).toBeChecked();
  await row.getByText('転入届', { exact: true }).click();
  await expect(check).not.toBeChecked();
});

test('long resource metadata wraps without crowding the title or pushing the action offscreen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/?component=resource-list');
  const row = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('checkbox', { name: '転入届', exact: true }) });
  const title = row.getByText('転入届', { exact: true });
  const identifier = row.getByText('JP202609APPLICATION0001234587120009876543', { exact: true });
  // Count the actual text lines, not the bounds of a potentially clipped block.
  for (const [text, shouldWrap] of [
    [title, false],
    [identifier, true],
  ] as const) {
    const lines = await text.evaluate((element) => {
      const range = new Range();
      range.selectNodeContents(element);
      return Array.from(range.getClientRects(), (rect) => ({ left: rect.left, right: rect.right }));
    });
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.length > 1).toBe(shouldWrap);
    expect(lines.every((line) => line.left >= 0 && line.right <= 320)).toBe(true);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await row.getByRole('button', { name: '転入届の詳細を見る' }).click();
  await expect(row.getByText(/A4判・全2ページ/)).toBeVisible();
  await expect(row.getByRole('checkbox')).not.toBeChecked();
});
