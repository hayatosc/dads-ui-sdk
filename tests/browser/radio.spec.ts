import { expect, test } from '@playwright/test';

test('validates the labeled set; arrow keys move the single successful choice', async ({
  page,
}) => {
  await page.goto('/?component=radio');
  const group = page.getByRole('group', { name: '書類の受け取り方法（必須）' });
  const mail = group.getByRole('radio', { name: '郵送' });
  const counter = group.getByRole('radio', { name: '窓口' });
  const delivery = group.getByRole('radio', { name: /宅配/ });
  await expect(delivery).toBeDisabled();
  await expect(mail).toHaveCSS('width', '20px');
  await expect(mail).toHaveCSS('border-top-width', '2px');
  await page.getByRole('button', { name: '選択内容を確認' }).click();
  await expect(mail).toBeFocused();
  await expect(mail).toHaveAttribute('aria-invalid', 'true');
  await expect(counter).toHaveAccessibleDescription(/受け取り方法を選択してください。 いずれか1つ/);
  await mail.press('Space');
  await expect(mail).toBeChecked();
  await expect(mail).not.toHaveAttribute('aria-invalid', 'true');
  await mail.press('ArrowDown');
  await expect(counter).toBeFocused();
  await expect(counter).toBeChecked();
  await expect(mail).not.toBeChecked();
  await delivery.click({ force: true });
  await expect(delivery).not.toBeChecked();
  await expect(counter).toBeChecked();
  expect(await page.$eval('form', (form) => new FormData(form).getAll('method'))).toEqual([
    'counter',
  ]);
  await counter.press('ArrowDown');
  await expect(mail).toBeFocused();
  await expect(mail).toBeChecked();
});
