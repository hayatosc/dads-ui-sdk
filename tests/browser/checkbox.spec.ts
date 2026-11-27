import { expect, test } from '@playwright/test';

test('mixed selection, group feedback and successful checkbox values', async ({ page }) => {
  await page.goto('/?component=checkbox');
  const group = page.getByRole('group', { name: '配信する情報' });
  const all = group.getByRole('checkbox', { name: 'すべて選択' });
  const news = group.getByRole('checkbox', { name: '広報' });
  await expect(news).toHaveAccessibleDescription('受け取りたい情報を1つ以上選んでください。');
  const events = group.getByRole('checkbox', { name: /イベント/ });
  await expect(events).toBeDisabled();
  await expect(news).toHaveCSS('width', '18px');
  await expect(all).toHaveCSS('width', '24px');
  await expect(all).toBeChecked({ indeterminate: true });
  await expect(all).toHaveJSProperty('checked', false);
  await page.keyboard.press('Tab');
  await expect(all).toBeFocused();
  await expect(all).toHaveCSS('outline-offset', '2px');
  await all.press('Space');
  await expect(group.getByRole('checkbox', { name: '防災' })).toBeChecked();
  await expect(all).toBeChecked();
  await expect(all).not.toBeChecked({ indeterminate: true });
  await events.click({ force: true });
  await expect(events).not.toBeChecked();
  expect(await page.$eval('form', (form) => new FormData(form).getAll('topic'))).toEqual([
    '広報',
    '防災',
  ]);
  await all.press('Space');
  await expect(news).not.toBeChecked();
  await expect(news).toHaveAttribute('aria-invalid', 'true');
  await expect(group).toHaveAccessibleDescription(/情報を選択してください。 受け取りたい/);
  await expect(news).toHaveAccessibleDescription(/情報を選択してください。/);
  await news.check();
  await expect(all).toBeChecked({ indeterminate: true });
  await expect(news).not.toHaveAttribute('aria-invalid', 'true');
});
