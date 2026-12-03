import { expect, test } from '@playwright/test';

test('a panel opens on activation and exposes its overview and every child destination', async ({
  page,
}) => {
  await page.goto('/?component=mega-menu');
  const nav = page.getByRole('navigation', { name: '手続メニュー' });
  const trigger = nav.getByRole('button', { name: '窓口案内' });
  await expect(trigger).toHaveCSS('min-height', '64px');
  await page.clock.install();
  await trigger.hover();
  await page.clock.runFor(1000);
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  const panel = page.locator('[data-slot="navigation-menu-viewport"]');
  await expect(panel).toHaveCSS('border-top-width', '1px');
  await expect(panel.getByRole('link')).toHaveText([
    '窓口案内の概要',
    '受付時間',
    '交通アクセス',
    '庁舎案内図',
  ]);
  const [panelBounds, navBounds, brandBounds] = await Promise.all([
    panel.boundingBox(),
    nav.boundingBox(),
    page.getByRole('link', { name: '市民サービスセンター' }).boundingBox(),
  ]);
  if (!panelBounds || !navBounds || !brandBounds)
    throw new Error('The panel, navigation and brand must have visible boxes');
  expect(navBounds.x).toBeGreaterThanOrEqual(brandBounds.x + brandBounds.width);
  expect(navBounds.y).toBeLessThan(brandBounds.y + brandBounds.height);
  expect(panelBounds.width).toBeGreaterThanOrEqual(navBounds.width - 2);
  await panel.getByRole('link', { name: '交通アクセス' }).click();
  await expect(page).toHaveURL(/#access$/);
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
});

test('keyboard opens and traverses panels, Escape returns to the trigger', async ({ page }) => {
  await page.goto('/?component=mega-menu');
  const nav = page.getByRole('navigation', { name: '手続メニュー' });
  const trigger = nav.getByRole('button', { name: '窓口案内' });
  await trigger.focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: '窓口案内の概要' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('link', { name: '受付時間' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('ArrowRight');
  const next = nav.getByRole('button', { name: '証明書の申請' });
  await expect(next).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('link', { name: '証明書の申請の概要' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#certificates$/);
});

test('the compact header has a usable mobile route to the same destinations', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/?component=mega-menu');
  await page.getByRole('button', { name: 'メニュー' }).click();
  const nav = page.getByRole('navigation', { name: '手続メニュー' });
  await expect(nav.getByRole('button')).toHaveCount(0);
  await nav.getByRole('link', { name: '住民票' }).click();
  await expect(page).toHaveURL(/#residence$/);
  await expect(nav).toHaveCount(0);
});

test('switching to a compact viewport removes an open desktop panel from the tab order', async ({
  page,
}) => {
  await page.goto('/?component=mega-menu');
  await page.getByRole('button', { name: '窓口案内' }).click();
  const overview = page.getByRole('link', { name: '窓口案内の概要' });
  await expect(overview).toBeVisible();
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(overview).toHaveCount(0);
  await page.getByRole('button', { name: 'メニュー' }).click();
  await expect(overview).toHaveCount(0);
  await expect(page.getByRole('link', { name: '受付時間' })).toHaveCount(1);
});
