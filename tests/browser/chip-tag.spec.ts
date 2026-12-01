import { expect, test } from '@playwright/test';

test('selected condition can be removed by keyboard and selected again', async ({ page }) => {
  await page.goto('/?component=chip-tag');
  const tag = page.getByRole('button', { name: 'オンライン対応を解除' });
  await expect(tag).toHaveClass(/rounded-full/);
  await expect(tag).toHaveCSS('min-height', '32px');
  expect(
    Number.parseFloat(
      await tag.evaluate((element) => getComputedStyle(element).borderTopLeftRadius),
    ),
  ).toBeGreaterThanOrEqual(16);
  await tag.focus();
  await page.keyboard.press('Space');
  const checkbox = page.getByRole('checkbox', { name: 'オンライン対応' });
  await expect(checkbox).not.toBeChecked();
  await expect(checkbox).toBeFocused();
  await expect(tag).toHaveCount(0);
  await checkbox.check();
  await expect(tag).toBeVisible();
});

test('removing a condition preserves the other chip and its selected value', async ({ page }) => {
  await page.goto('/?component=chip-tag.fixture');
  const onlineTag = page.getByRole('button', { name: 'オンライン対応を解除' });
  const walkInTag = page.getByRole('button', { name: '予約不要を解除' });
  const walkInChoice = page.getByRole('checkbox', { name: '予約不要' });
  await expect(walkInTag).toBeVisible();
  await expect(walkInChoice).toBeChecked();
  await onlineTag.press('Enter');
  await expect(onlineTag).toHaveCount(0);
  await expect(page.getByRole('checkbox', { name: 'オンライン対応' })).not.toBeChecked();
  await expect(walkInTag).toBeVisible();
  await expect(walkInChoice).toBeChecked();
});
