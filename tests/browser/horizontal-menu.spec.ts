import { expect, test } from '@playwright/test';

test('horizontal menu opens by activation, restores focus, and follows grouped links', async ({
  page,
}) => {
  await page.goto('/?component=horizontal-menu&section=forms');
  const nav = page.getByRole('navigation', { name: 'サイト内メニュー' });
  const home = nav.getByRole('link', { name: '利用案内' });
  const trigger = nav.getByRole('button', { name: '手続き' });
  await expect(home).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(home).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/?component=horizontal-menu');
  await expect(home).toHaveAttribute('aria-current', 'page');
  await expect(home).toHaveCSS('min-height', '64px');
  await expect(home).toHaveCSS('border-bottom-width', '4px', { pseudo: 'after' });
  await expect(trigger).toHaveCSS('border-bottom-width', '0px', { pseudo: 'after' });
  await trigger.hover();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await trigger.focus();
  await trigger.press('Enter');
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  const forms = page.getByRole('link', { name: '申請書の一覧' });
  await expect(forms).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(forms).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.press('ArrowDown');
  await expect(forms).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/?component=horizontal-menu&section=forms');
  await expect(page.getByRole('heading', { name: '申請書の一覧' })).toBeVisible();
  await trigger.click();
  await expect(forms).toHaveAttribute('aria-current', 'page');
  await page.getByRole('main').getByRole('heading', { level: 1 }).click();
  await expect(forms).toBeHidden();
});
