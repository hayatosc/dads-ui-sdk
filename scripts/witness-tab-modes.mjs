import assert from 'node:assert/strict';
import { expect } from '@playwright/test';

/** @param {import('@playwright/test').Page} page @param {import('@playwright/test').Locator} root */
export async function serviceTabKeys(page, root) {
  const links = root.locator('.dads-tab__list').getByRole('link');
  const panels = root.locator('.dads-tab__panel');
  const first = links.nth(0), second = links.nth(1);
  await expect(first).toHaveAttribute('aria-current', 'true');
  await expect(root.getByRole('tab')).toHaveCount(0);
  await expect(panels.nth(1)).toBeHidden();
  await first.focus();
  await page.keyboard.press('Tab');
  await expect(second).toBeFocused();
  await expect(first).toHaveAttribute('aria-current', 'true');
  await page.keyboard.press('ArrowLeft');
  await expect(second).toBeFocused();
  await expect(panels.nth(1)).toBeHidden();
  const before = page.url();
  await page.keyboard.press('Enter');
  const heading = panels.nth(1).getByRole('heading', { name: (await second.innerText()).trim(), exact: true });
  await expect(second).toHaveAttribute('aria-current', 'true');
  await expect(panels.nth(0)).toBeHidden();
  await expect(heading).toBeFocused();
  const level = await root.locator('.dads-tab__list').evaluate(list => {
    const heading = document.getElementById(list.getAttribute('aria-labelledby'));
    return heading ? Number(heading.tagName.slice(1)) : 0;
  });
  const headingLevel = await heading.evaluate(el => Number(el.tagName.slice(1)));
  assert.ok(level >= 1 && level <= 5);
  assert.equal(headingLevel, level + 1);
  assert.equal(before, page.url());
  const href = await second.getAttribute('href');
  assert.ok(href?.startsWith('#'));
  assert.equal(decodeURIComponent(href.slice(1)), await panels.nth(1).getAttribute('id'));
  return { sequentialFocus: true, selectionOnFocus: false, current: await second.getAttribute('aria-current'), headingLevel, sectionLevel: level, panelTargetMatches: true, stayedOnPage: true };
}

/** @param {import('@playwright/test').Page} page @param {import('@playwright/test').Locator} root */
export async function applicationTabKeys(page, root) {
  const tabs = root.getByRole('tab');
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.nth(1)).toHaveAttribute('tabindex', '-1');
  await tabs.nth(0).press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  const panel = root.getByRole('tabpanel');
  await expect(panel).toHaveCount(1);
  assert.equal(await panel.getAttribute('aria-labelledby'), await tabs.nth(1).getAttribute('id'));
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toBeFocused();
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  return { singleTabStop: await tabs.evaluateAll(items => items.filter(item => item.tabIndex === 0).length), selectedByArrow: true, panelLabelMatches: true, returnedByHome: true };
}

/** @param {import('@playwright/test').Page} page @param {import('@playwright/test').Locator} root @param {boolean} realDestination */
export async function pageTabKeys(page, root, realDestination) {
  const links = root.locator('a.dads-tab__tab');
  const second = links.nth(1);
  await expect(links.nth(0)).toHaveAttribute('aria-current', 'page');
  await expect(root.getByRole('tab')).toHaveCount(0);
  await expect(root.getByRole('tabpanel')).toHaveCount(0);
  const before = page.url();
  const href = await second.getAttribute('href');
  assert.ok(href);
  const destination = new URL(href, before).href;
  assert.notEqual(before, destination);
  const response = realDestination ? page.waitForResponse(r => r.request().isNavigationRequest() && r.url() === destination) : null;
  await second.press('Enter');
  await expect(page).toHaveURL(destination);
  if (response) {
    assert.ok((await response).ok());
    await expect(second).toHaveAttribute('aria-current', 'page');
    await page.goBack();
    await expect(page).toHaveURL(before);
    await expect(links.nth(0)).toHaveAttribute('aria-current', 'page');
  }
  return { nativeHref: href, followed: destination, currentPage: true, documentNavigationAndBack: realDestination };
}
