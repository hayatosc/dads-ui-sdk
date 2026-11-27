import { expect, test } from '@playwright/test';

test('full header places the brand and utility above the navigation', async ({ page }) => {
  await page.goto('/?component=header-container');
  const header = page.locator('main header');
  const utility = header.getByRole('link', { name: 'お問い合わせ' });
  const brand = header.getByRole('link', { name: 'くらしの手続案内' });
  const nav = header.getByRole('navigation', { name: '主な手続' });
  await expect(nav).toBeVisible();
  await expect(header.getByRole('button')).toHaveCount(0);
  await expect(header).toHaveCSS('border-bottom', '1px solid rgb(148, 148, 148)');
  const [brandBox, utilityBox, navBox] = await Promise.all([
    brand.boundingBox(),
    utility.boundingBox(),
    nav.boundingBox(),
  ]);
  if (!brandBox || !utilityBox || !navBox) throw new Error('Header slots must have visible boxes');
  expect(brandBox.x + brandBox.width).toBeLessThan(utilityBox.x);
  expect(utilityBox.y + utilityBox.height).toBeLessThanOrEqual(navBox.y);
  const links = header.getByRole('link');
  const destinations = await links.evaluateAll((items) =>
    items.map((item) => [item.textContent, item.getAttribute('href')]),
  );
  await nav.getByRole('link', { name: '引っ越し' }).click();
  await expect(page).toHaveURL(/#city-moving$/);
  await page.setViewportSize({ width: 375, height: 812 });
  await header.getByRole('button', { name: 'メニュー' }).click();
  expect(
    await links.evaluateAll((items) =>
      items.map((item) => [item.textContent, item.getAttribute('href')]),
    ),
  ).toEqual(destinations);
});

test('narrow disclosure includes the displaced utilities and navigation', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/?component=header-container');
  const header = page.locator('main header');
  const trigger = header.getByRole('button', { name: 'メニュー' });
  const nav = header.getByRole('navigation', { name: '主な手続' });
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(trigger).toHaveCSS('min-height', '44px');
  await expect(nav).toHaveCount(0);
  await trigger.focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: '部品の一覧に戻る' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(trigger).toBeFocused();
  await page.keyboard.press('Space');
  const close = header.getByRole('button', { name: '閉じる' });
  await expect(close).toHaveAttribute('aria-expanded', 'true');
  await expect(nav).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(header.getByRole('link', { name: 'お問い合わせ' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(nav).toHaveCount(0);
  await trigger.click();
  await nav.getByRole('link', { name: '子育て' }).click();
  await expect(page).toHaveURL(/#city-family$/);
  await expect(page.getByRole('heading', { name: '子育て' })).toBeFocused();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
});

test('Escape dismisses a compact navigation drawer before its enclosing disclosure', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/?component=header-container');
  await page.getByLabel('ヘッダーの構成').selectOption('mobile');
  const trigger = page.getByRole('button', { name: 'メニュー', exact: true });
  await trigger.click();
  const opener = page.getByRole('button', { name: '主な手続' });
  await opener.click();
  await expect(page.locator('dialog:modal')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog:modal')).toHaveCount(0);
  await expect(opener).toBeFocused();
  await expect(page.getByRole('button', { name: '閉じる' })).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});

test('changing navigation layout unmounts the outgoing variant and clears modality', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/?component=header-container');
  await page.getByLabel('ヘッダーの構成').selectOption('mobile');
  const header = page.locator('main header');
  const trigger = header.getByRole('button', { name: 'メニュー', exact: true });
  await trigger.click();
  const opener = header.getByRole('button', { name: '主な手続' });
  await opener.click();
  await expect(page.locator('dialog:modal')).toHaveCount(1);
  await page.setViewportSize({ width: 1024, height: 812 });
  await expect(page.locator('dialog:modal')).toHaveCount(0);
  await expect(header.locator('dialog')).toHaveCount(0);
  const desktopNavigation = header.locator('nav[aria-label="主な手続"]');
  await desktopNavigation.getByRole('link', { name: '引っ越し' }).click();
  await expect(page).toHaveURL(/#city-moving$/);
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(desktopNavigation).toHaveCount(0);
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await trigger.click();
  await expect(opener).toHaveAttribute('aria-expanded', 'false');
});

test('only displaced header slots have a compact disclosure', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/?component=header-container');
  const variant = page.getByLabel('ヘッダーの構成');
  const header = page.locator('main header');
  await variant.selectOption('brand');
  await expect(header.getByRole('link', { name: 'くらしの手続案内' })).toBeVisible();
  await expect(header.getByRole('button')).toHaveCount(0);
  await expect(header.locator('.dads-header-container__panel')).toHaveCount(0);
  await variant.selectOption('utilities');
  await header.getByRole('button', { name: 'メニュー' }).click();
  await expect(header.getByRole('link', { name: 'お問い合わせ' })).toBeVisible();
});
