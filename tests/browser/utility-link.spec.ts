import { expect, test } from '@playwright/test';

test('utility link distinguishes a new tab and a keyboard-activatable local link', async ({
  page,
}) => {
  await page.goto('/?component=utility-link');
  const external = page.getByRole('link', { name: 'デジタル庁のウェブサイト 新規タブで開きます' });
  await expect(external).toHaveAttribute('target', '_blank');
  await expect(external).toHaveAttribute('href', 'https://www.digital.go.jp/');
  const contact = page.getByRole('link', { name: '問い合わせ窓口' });
  await expect(contact.locator(':scope > span:not([aria-hidden])')).toHaveCSS(
    'text-underline-offset',
    '3px',
  );
  await page.keyboard.press('Tab');
  await expect(contact).toBeFocused();
  await expect(contact).toHaveCSS('border-top-left-radius', '4px');
  await expect(contact).toHaveCSS('background-color', 'rgb(255, 212, 61)');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.getByRole('heading', { name: '問い合わせ窓口' })).toBeFocused();
});
