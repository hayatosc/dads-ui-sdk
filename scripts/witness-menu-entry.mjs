import { expect } from '@playwright/test';

/** @param {import('@playwright/test').Page} page @param {() => Promise<void>} afterFirst @param {() => Promise<void>} afterSecond */
export async function witnessMenuEntry(page, afterFirst, afterSecond) {
  const trigger = page.locator('.dads-menu-list-box__opener');
  const menu = page.getByRole('menu');
  const items = menu.getByRole('menuitem');
  const steps = [];
  async function checkItem(index) {
    await expect(items.nth(index), `focus on item ${index + 1}`).toBeFocused();
    await expect(items.nth(index)).toHaveAttribute('tabindex', '0');
    await expect(menu.locator('[role="menuitem"][tabindex="0"]')).toHaveCount(1);
    steps.push(`focus:${index + 1}`);
  }
  async function open() {
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await trigger.click();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await checkItem(0);
  }
  async function choose(index) {
    await page.keyboard.press('Enter');
    await expect(menu).toBeHidden();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toBeFocused();
    await (index === 0 ? afterFirst() : afterSecond());
    steps.push(`activate:${index + 1}`, 'closed:trigger');
  }
  await open();
  await choose(0);
  await open();
  await page.keyboard.press('ArrowDown');
  await checkItem(1);
  await choose(1);
  return steps;
}
