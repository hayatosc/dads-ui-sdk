import assert from 'node:assert/strict';
import { expect } from '@playwright/test';

/** @param {import('@playwright/test').Page} page @param {import('@playwright/test').Locator} carousel */
export async function witnessCarouselKeys(page, carousel) {
  const tabs = carousel.getByRole('tablist').getByRole('tab');
  const panel = carousel.getByRole('tabpanel');
  await expect(tabs.first()).toBeVisible();
  const count = await tabs.count();
  assert.ok(count >= 3);
  await tabs.first().focus();
  const steps = [];
  const images = new Map();
  for (const [key, n] of [
    ['initial', 1], ['ArrowDown', 2], ['ArrowUp', 1], ['ArrowUp', count],
    ['ArrowDown', 1], ['ArrowLeft', count], ['ArrowRight', 1], ['ArrowRight', 2], ['ArrowLeft', 1],
  ]) {
    if (key !== 'initial') await page.keyboard.press(key);
    const tab = tabs.nth(n - 1);
    await expect(tab, `${key}: focus on slide ${n}`).toBeFocused();
    await expect(tab).toHaveAttribute('aria-selected', 'true');
    await expect(tab).toHaveAttribute('tabindex', '0');
    await expect(carousel.getByRole('tab', { selected: true })).toHaveCount(1);
    assert.equal(await tabs.evaluateAll(items => items.filter(item => item.tabIndex === 0).length), 1);
    await expect(panel).toHaveCount(1);
    await expect(panel).toHaveAccessibleName(`スライド${n}`);
    await expect(carousel.locator('.dads-carousel__panel-number[aria-current="true"]')).toHaveText(String(n));
    const image = panel.getByRole('img');
    await expect(image).toBeVisible();
    const alt = await image.getAttribute('alt');
    assert.ok(alt);
    if (images.has(n)) assert.equal(images.get(n), alt);
    images.set(n, alt);
    steps.push({ key, slide: n, label: await tab.getAttribute('aria-label') ?? (await tab.innerText()).replace(/\s/g, ''), image: alt });
  }
  assert.equal(new Set(images.values()).size, 3, 'First, second and last must show different slides');
  return { count, steps };
}
