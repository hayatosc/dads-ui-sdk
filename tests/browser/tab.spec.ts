import { expect, test } from '@playwright/test';

test('arrow keys choose the associated panel but cannot activate a disabled tab', async ({
  page,
}) => {
  await page.goto('/?component=tab');
  const list = page.getByRole('tablist', { name: '施設情報' });
  const hours = list.getByRole('tab', { name: '開館時間' });
  const access = list.getByRole('tab', { name: '交通案内' });
  const events = list.getByRole('tab', { name: '催し（準備中）' });
  await expect(hours).toHaveAttribute('aria-selected', 'true');
  await expect(hours.locator('span')).toHaveCSS('border-top-width', '5px');
  await expect(hours.locator('span')).toHaveCSS('font-weight', '700');
  await page.getByRole('tabpanel', { name: '開館時間' }).press('Shift+Tab');
  await expect(hours).toBeFocused();
  await hours.press('ArrowLeft');
  await expect(hours).toBeFocused();
  await hours.press('ArrowUp');
  await expect(hours).toBeFocused();
  await hours.press('ArrowRight');
  await expect(access).toBeFocused();
  await access.press('ArrowUp');
  await expect(hours).toBeFocused();
  await expect(hours).toHaveAttribute('aria-selected', 'true');
  await hours.press('ArrowDown');
  await expect(access).toBeFocused();
  await expect(page.getByRole('tabpanel', { name: '交通案内' })).toHaveText(
    '中央駅の東口から徒歩五分です。',
  );
  await expect(page.getByText('火曜日から日曜日の午前九時に開館します。')).toBeHidden();
  await access.press('ArrowDown');
  await expect(events).toBeFocused();
  await expect(events).toHaveAttribute('aria-disabled', 'true');
  await events.press('Enter');
  await expect(access).toHaveAttribute('aria-selected', 'true');
  await events.press('Home');
  await expect(hours).toBeFocused();
  await expect(hours).toHaveAttribute('aria-selected', 'true');
});

test('vertical manual tabs separate moving focus from activation', async ({ page }) => {
  await page.goto('/?component=tab');
  const list = page.getByRole('tablist', { name: '館内案内' });
  const first = list.getByRole('tab', { name: '一階' });
  const second = list.getByRole('tab', { name: '二階' });
  await expect(list).toHaveAttribute('aria-orientation', 'vertical');
  await expect(list).toHaveCSS('flex-direction', 'column');
  await first.press('ArrowDown');
  await expect(second).toBeFocused();
  await expect(first).toHaveAttribute('aria-selected', 'true');
  await second.press('ArrowLeft');
  await expect(first).toBeFocused();
  await first.press('ArrowRight');
  await expect(second).toBeFocused();
  await expect(first).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel', { name: '一階' })).toBeVisible();
  await second.press('Home');
  await expect(first).toBeFocused();
  await first.press('End');
  await expect(second).toBeFocused();
  await second.press('ArrowDown');
  await expect(second).toBeFocused();
  await second.press('ArrowRight');
  await expect(second).toBeFocused();
  await second.press('Space');
  await expect(page.getByRole('tabpanel', { name: '二階' })).toHaveText('静かな学習室があります。');
  await expect(second).toHaveAttribute('aria-selected', 'true');
  await second.press('Home');
  await expect(second).toHaveAttribute('aria-selected', 'true');
  await first.press('Enter');
  await expect(first).toHaveAttribute('aria-selected', 'true');
});

test('service links are separate Tab stops and activation focuses the revealed heading', async ({
  page,
}) => {
  await page.goto('/?component=tab');
  const list = page.getByRole('list', { name: '手続きの流れ' });
  const before = list.getByRole('link', { name: '申請前' });
  const after = list.getByRole('link', { name: '申請後' });
  await expect(list.getByRole('listitem')).toHaveCount(2);
  await expect(before).toHaveAttribute('aria-current', 'true');
  await expect(after).not.toHaveAttribute('aria-current');
  await expect(page.getByText('受付番号を保管してください。')).toBeHidden();
  await page.keyboard.press('Tab');
  await expect(before).toBeFocused();
  await before.press('ArrowRight');
  await expect(before).toBeFocused();
  await before.press('Tab');
  await expect(after).toBeFocused();
  await expect(before).toHaveAttribute('aria-current', 'true');
  await after.press('Enter');
  const heading = page.getByRole('heading', { name: '申請後', level: 3 });
  await expect(heading).toBeFocused();
  await expect(heading).toHaveAttribute('tabindex', '-1');
  const target = await heading.locator('..').getAttribute('id');
  expect(target).toBeTruthy();
  await expect(after).toHaveAttribute('href', `#${target}`);
  await expect(before).not.toHaveAttribute('aria-current');
  await expect(after).toHaveAttribute('aria-current', 'true');
  await expect(page.getByText('受付番号を保管してください。')).toBeVisible();
  await expect(page.getByText('申請内容を確認します。')).toBeHidden();
  await after.click();
  await expect(heading).toBeFocused();
  await before.click();
  await expect(page.getByRole('heading', { name: '申請前', level: 3 })).toBeFocused();
  await expect(page).toHaveURL('/?component=tab');
});

test('page links navigate to different documents and expose only the current page', async ({
  page,
}) => {
  await page.goto('/?component=tab');
  const list = page.getByRole('list', { name: '案内ページ' });
  const overview = list.getByRole('link', { name: '申請の概要' });
  const documents = list.getByRole('link', { name: '必要書類' });
  await expect(overview).toHaveAttribute('href', '?component=tab&section=overview');
  await expect(overview).toHaveAttribute('aria-current', 'page');
  await expect(documents).toHaveAttribute('href', '?component=tab&section=documents');
  await expect(documents).not.toHaveAttribute('aria-current');
  await expect(page.locator('.dads-tab[data-mode="links"] .dads-tab__panel')).toHaveCount(0);
  await expect(page.getByRole('tablist')).toHaveCount(2);
  await expect(page.getByRole('tabpanel')).toHaveCount(2);
  await overview.press('Tab');
  await expect(documents).toBeFocused();
  await documents.press('Enter');
  await expect(page).toHaveURL('/?component=tab&section=documents');
  await expect(documents).toHaveAttribute('aria-current', 'page');
  await expect(overview).not.toHaveAttribute('aria-current');
  await expect(page.getByText('本人確認書類を用意してください。')).toBeVisible();
  await page.goBack();
  await expect(overview).toHaveAttribute('aria-current', 'page');
});

test('Vue tab example follows page links with Enter and restores the current page on Back', async ({
  page,
}) => {
  await page.goto('/vue/?component=tab');
  const list = page.getByRole('list', { name: '案内ページ' });
  const overview = list.getByRole('link', { name: '申請の概要' });
  const documents = list.getByRole('link', { name: '必要書類' });
  await expect(overview).toHaveAttribute('aria-current', 'page');
  await overview.press('Tab');
  await expect(documents).toBeFocused();
  await documents.press('Enter');
  await expect(page).toHaveURL('/vue/?component=tab&section=documents');
  await expect(documents).toHaveAttribute('aria-current', 'page');
  await expect(overview).not.toHaveAttribute('aria-current');
  await expect(page.getByText('本人確認書類を用意してください。')).toBeVisible();
  await expect(page.locator('.dads-tab[data-mode="links"] .dads-tab__panel')).toHaveCount(0);
  await page.goBack();
  await expect(overview).toHaveAttribute('aria-current', 'page');
});
