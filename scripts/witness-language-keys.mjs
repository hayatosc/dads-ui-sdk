import { expect } from '@playwright/test';

/** @param {import('@playwright/test').Page} page */
export async function witnessLanguageKeys(page) {
  const opener = page.getByRole('button', { name: 'Language', exact: true });
  const links = page.locator('a[hreflang]');
  const first = links.first(), second = links.nth(1), last = links.last();
  const steps = [];
  await opener.focus();
  await expect(opener).toHaveAttribute('aria-expanded', 'false');
  for (const key of ['ArrowDown', 'ArrowUp']) {
    // Inspect the trusted event after dispatch without intercepting the browser's default.
    const event = await page.evaluateHandle(() => {
      let received;
      window.addEventListener('keydown', e => { received = e; }, { once: true, capture: true, passive: true });
      return () => received && { key: received.key, trusted: received.isTrusted, defaultPrevented: received.defaultPrevented };
    });
    await page.keyboard.press(key);
    const result = await event.evaluate(read => read());
    await event.dispose();
    expect(result).toEqual({ key, trusted: true, defaultPrevented: false });
    await expect(opener).toBeFocused();
    await expect(opener).toHaveAttribute('aria-expanded', 'false');
    await expect(first).toBeHidden();
    steps.push({ ...result, open: false, focus: 'opener' });
  }
  for (const [key, open, target, name] of [
    ['Enter', true, opener, 'opener'], ['ArrowDown', true, first, 'first'],
    ['ArrowDown', true, second, 'second'], ['ArrowUp', true, first, 'first'],
    ['ArrowUp', true, last, 'last'], ['ArrowDown', true, first, 'first'],
    ['End', true, last, 'last'], ['Home', true, first, 'first'], ['Escape', false, opener, 'opener'],
    ['Space', true, opener, 'opener'], ['ArrowUp', true, last, 'last'], ['Escape', false, opener, 'opener'],
    ['Enter', true, opener, 'opener'], ['Space', false, opener, 'opener'],
    ['Space', true, opener, 'opener'], ['Tab', true, first, 'first'], ['Escape', false, opener, 'opener'],
  ]) {
    await page.keyboard.press(key);
    await expect(opener).toHaveAttribute('aria-expanded', String(open));
    if (open) await expect(first).toBeVisible(); else await expect(first).toBeHidden();
    await expect(target).toBeFocused();
    steps.push({ key, open: await opener.getAttribute('aria-expanded') === 'true', focus: name });
  }
  return steps;
}
