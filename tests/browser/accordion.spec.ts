import { expect, test } from '@playwright/test';

test('native heading summaries expand independently and return focus from the content', async ({
  page,
}) => {
  await page.goto('/?component=accordion');
  const first = page.locator('summary').filter({ hasText: '図書館カードを作るには' });
  const content = page.getByText(
    '住所のわかる本人確認書類を持って、貸出カウンターへお越しください。',
  );
  await expect(first.locator('h2')).toHaveText('図書館カードを作るには');
  await expect(content).toBeHidden();
  await page.keyboard.press('Tab');
  await expect(first).toBeFocused();
  await expect(first).toHaveCSS('outline-width', '4px');
  await first.press('Enter');
  await expect(content).toBeVisible();
  const second = page.locator('summary').filter({ hasText: '本を返すには' });
  await second.click();
  await expect(
    page.getByText('開館中はカウンターへ、閉館後は入口の返却ポストへお返しください。'),
  ).toBeVisible();
  await expect(content).toBeVisible();
  await page.getByRole('link', { name: '「図書館カードを作るには」の先頭へ戻る' }).click();
  await expect(first).toBeFocused();
  await first.press('Space');
  await expect(content).toBeHidden();
  await page.keyboard.press('Tab');
  await expect(second).toBeFocused();
  const icon = first.locator(':scope > * > span[aria-hidden="true"]');
  await expect(icon).toHaveCSS('width', '32px');
  await page.setViewportSize({ width: 375, height: 700 });
  await expect(icon).toHaveCSS('width', '20px');
});
