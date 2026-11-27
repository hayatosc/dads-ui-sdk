import { expect, test } from '@playwright/test';

test('closed arrows belong to the browser; Enter and Space toggle the language list', async ({
  page,
}) => {
  await page.goto('/?component=language-selector');
  const trigger = page.getByRole('button', { name: 'Language' });
  await expect(trigger).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(trigger).toBeFocused();
  for (const key of ['ArrowDown', 'ArrowUp']) {
    const event = await page.evaluateHandle(() => {
      let observed: KeyboardEvent | undefined;
      window.addEventListener(
        'keydown',
        (e) => {
          observed = e;
        },
        { capture: true, once: true, passive: true },
      );
      return () => observed && [observed.isTrusted, observed.key, observed.defaultPrevented];
    });
    await page.keyboard.press(key);
    expect(await event.evaluate((read) => read())).toEqual([true, key, false]);
    await event.dispose();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toBeFocused();
    await expect(page.getByRole('link', { name: '日本語' })).toBeHidden();
  }
  const japanese = page.getByRole('link', { name: '日本語' });
  const english = page.getByRole('link', { name: 'English' });
  const korean = page.getByRole('link', { name: '한국어' });
  await page.keyboard.press('Enter');
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(trigger).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(japanese).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(english).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(japanese).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(korean).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(japanese).toBeFocused();
  await page.keyboard.press('End');
  await expect(korean).toBeFocused();
  await page.keyboard.press('Home');
  await expect(japanese).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(japanese).toBeHidden();
  await expect(trigger).toBeFocused();
  await page.keyboard.press('Space');
  await expect(trigger).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(korean).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(trigger).toBeFocused();
});

test('language links expose autonyms, follow Tab order and navigate to their native destinations', async ({
  page,
}) => {
  await page.goto('/?component=language-selector');
  const trigger = page.getByRole('button', { name: 'Language' });
  const japanese = page.getByRole('link', { name: '日本語' });
  const english = page.getByRole('link', { name: 'English' });
  await expect(trigger).toHaveAttribute('lang', 'en');
  await expect(trigger).toHaveCSS('min-height', '36px');
  await trigger.press('Space');
  await expect(japanese).toHaveAttribute('aria-current', 'true');
  await expect(english).toHaveAttribute('href', '?component=language-selector&lang=en');
  await expect(english).toHaveAttribute('lang', 'en');
  await expect(english).toHaveAttribute('hreflang', 'en');
  await page.keyboard.press('Tab');
  await expect(japanese).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(english).toBeFocused();
  await page.keyboard.press('End');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: '部品の一覧に戻る' })).toBeFocused();
  await expect(english).toBeHidden();
  await trigger.click();
  await expect(english).toBeVisible();
  await page.getByRole('main').getByRole('heading', { level: 1 }).click();
  await expect(english).toBeHidden();
  await trigger.press('Enter');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect(english).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\?component=language-selector&lang=en$/);
  await expect(page.getByRole('heading', { name: 'Visitor information' })).toHaveAttribute(
    'lang',
    'en',
  );
  await trigger.click();
  await expect(english).toHaveAttribute('aria-current', 'true');
  await expect(japanese).not.toHaveAttribute('aria-current', 'true');
});

test('the Vue language selector navigates to the English catalogue example', async ({ page }) => {
  await page.goto('/vue/?component=language-selector');
  const trigger = page.getByRole('button', { name: 'Language' });
  const panel = page.getByRole('dialog', { name: 'Language' });
  const english = panel.getByRole('link', { name: 'English' });
  await trigger.click();
  await Promise.all([
    page.waitForRequest(
      (request) => request.isNavigationRequest() && request.frame() === page.mainFrame(),
    ),
    english.click(),
  ]);
  await expect(page).toHaveURL('/vue/?component=language-selector&lang=en');
  await expect(
    page.getByRole('heading', { level: 2, name: 'Visitor information' }),
  ).toHaveAttribute('lang', 'en');
  await trigger.click();
  await expect(english).toHaveAttribute('aria-current', 'true');
  await expect(panel.locator('[aria-current="true"]')).toHaveCount(1);
});
