import { expect, test } from '@playwright/test';

test('binary switch changes presentation immediately without submitting its form', async ({
  page,
}) => {
  await page.goto('/?component=switch');
  const toggle = page.getByRole('switch', { name: 'ふりがな表示' });
  await expect(toggle).toHaveAttribute('type', 'button');
  await expect(toggle).not.toBeChecked();
  await expect(toggle).toHaveAccessibleDescription('見出しのふりがなの表示を切り替えます。');
  await expect(toggle.locator(':scope > span[aria-hidden="true"]')).toHaveCSS('width', '56px');
  await page.$eval('form', (form) =>
    form.addEventListener('submit', () => {
      form.dataset.submitted = 'true';
    }),
  );
  await page.keyboard.press('Tab');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveCSS('outline-width', '4px');
  await toggle.press('Enter');
  await expect(toggle).toBeChecked();
  await expect(page.locator('rt')).toHaveText('しんせい');
  expect(await page.$eval('form', (form) => new FormData(form).get('furigana'))).toBe('visible');
  await toggle.press('Space');
  await expect(toggle).not.toBeChecked();
  expect(await page.$eval('form', (form) => new FormData(form).has('furigana'))).toBe(false);
  await expect(page.locator('rt')).toHaveCount(0);
  await page.getByText('ふりがな表示', { exact: true }).click();
  await expect(toggle).toBeChecked();
  await expect(page.locator('form')).not.toHaveAttribute('data-submitted', 'true');
});

test('both mode switches have complementary states and change the preview', async ({ page }) => {
  await page.goto('/?component=switch');
  const group = page.getByRole('group', { name: '説明の長さ' });
  const short = group.getByRole('switch', { name: '短い' });
  const full = group.getByRole('switch', { name: '詳しい' });
  await expect(short).toBeChecked();
  await expect(full).not.toBeChecked();
  await short.press('Enter');
  await expect(short).not.toBeChecked();
  await expect(full).toBeChecked();
  await expect(page.getByText('必要な書類をそろえて、窓口または郵送で提出します。')).toBeVisible();
  expect(await page.$eval('form', (form) => new FormData(form).get('description'))).toBe('full');
  await full.press('Space');
  await expect(short).toBeChecked();
  await expect(page.getByText('書類を提出します。')).toBeVisible();
});

test('a locked unchecked preference remains off without blocking submission', async ({ page }) => {
  await page.goto('/?component=form-validity-fixture');
  const toggle = page.getByRole('switch', { name: '通知 編集不可' });
  await expect(toggle).toHaveAttribute('aria-readonly', 'true');
  await expect(toggle).not.toHaveAttribute('aria-required', 'true');
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await toggle.press('Space');
  await expect(toggle).not.toBeChecked();
  await page.getByRole('button', { name: '送信', exact: true }).click();
  await expect(page.getByText('送信：1回')).toBeVisible();
  expect(await page.$eval('form', (form) => new FormData(form).has('notifications'))).toBe(false);
});

test('a disabled preference stays on but only its read-only peer is focusable and successful', async ({
  page,
}) => {
  await page.goto('/?component=switch.fixture');
  const disabled = page.getByRole('switch', { name: '自動更新' });
  const readOnly = page.getByRole('switch', { name: '通知 編集不可' });
  await expect(disabled).toBeDisabled();
  await expect(disabled).toBeChecked();
  await page.keyboard.press('Tab');
  await expect(readOnly).toBeFocused();
  await expect(readOnly).toHaveAttribute('aria-readonly', 'true');
  await readOnly.press('Enter');
  await expect(readOnly).toBeChecked();
  await disabled.click({ force: true });
  await expect(disabled).toBeChecked();
  expect(await page.$eval('form', (form) => [...new FormData(form).keys()])).toEqual([
    'notifications',
  ]);
});
