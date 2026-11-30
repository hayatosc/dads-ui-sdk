import { expect, test } from '@playwright/test';

test('native save actions, an aria-disabled submit and a keyboard link work together in the form', async ({
  page,
}) => {
  await page.goto('/?component=button');
  const save = page.getByRole('button', { name: '下書きを保存' });
  const submissions = await page.locator('form').evaluateHandle((form) => {
    let count = 0;
    form.addEventListener('submit', () => {
      count++;
    });
    return () => count;
  });
  await save.focus();
  await save.press('Enter');
  await expect(page.getByRole('status')).toHaveText('保存回数：1');
  await save.press('Space');
  await expect(page.getByRole('status')).toHaveText('保存回数：2');
  await expect(save).toHaveCSS('outline-width', '4px');
  const submit = page.getByRole('button', { name: '申請を送信' });
  await expect(submit).toBeDisabled();
  await expect(submit).toHaveAccessibleDescription('必要な項目をすべて入力すると送信できます。');
  // DADS keeps the unavailable submit in the tab order and explains why it cannot be used.
  await page.keyboard.press('Tab');
  await expect(submit).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  await page.keyboard.press('Tab');
  const link = page.getByRole('link', { name: '保存について' });
  await expect(link).toBeFocused();
  await submit.click({ force: true });
  expect(await submissions.evaluate((read) => read())).toBe(0);
  await submissions.dispose();
  await link.press('Enter');
  await expect(page).toHaveURL(/#button-notes$/);
});
