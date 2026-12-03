import { expect, test } from '@playwright/test';

test('Vue catalogue loads MegaMenu with a shared viewport anchored to the whole navigation list', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 1000 });
  await page.goto('/vue/');
  const catalogueLink = page
    .getByRole('navigation', { name: '部品見本' })
    .getByRole('link', { name: 'メガメニュー' });
  await catalogueLink.click();
  await expect(page).toHaveURL(/\/vue\/\?component=mega-menu$/);
  await expect(catalogueLink).toHaveAttribute('aria-current', 'page');
  const nav = page.getByRole('navigation', { name: '手続メニュー' });
  const trigger = nav.getByRole('button', { name: '窓口案内' });
  const list = nav.locator('[data-slot="navigation-menu-list"]');
  const viewport = nav.locator('[data-slot="navigation-menu-viewport"]');
  await expect(trigger).toHaveCSS('min-height', '64px');
  await trigger.click();
  await expect(viewport).toHaveCSS('border-top-width', '1px');
  await expect(viewport).toHaveCSS('overflow-y', 'auto');
  await expect(viewport.getByRole('link', { name: '窓口案内の概要' })).toHaveAttribute(
    'href',
    '#visiting',
  );
  await expect
    .poll(async () => {
      const [panelBox, listBox] = await Promise.all([viewport.boundingBox(), list.boundingBox()]);
      return (
        panelBox &&
        listBox &&
        Math.abs(panelBox.x - listBox.x) <= 1 &&
        Math.abs(panelBox.width - listBox.width) <= 1
      );
    })
    .toBe(true);
});
