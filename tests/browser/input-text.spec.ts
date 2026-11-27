import { expect, test } from '@playwright/test';
import { recordObservations } from '../support/observations';

test('clicking the visible label focuses the input; invalid stays editable while disabled is not submitted', async ({
  page,
}, info) => {
  await page.goto('/?component=input-text');
  const email = page.getByRole('textbox', { name: /メールアドレス/ });
  const disabled = page.getByRole('textbox', { name: '代理人の連絡先' });
  await page
    .locator('label')
    .filter({ hasText: /^メールアドレス/ })
    .click();
  await expect(email).toBeFocused();
  const focused = await page.evaluate(() => document.activeElement?.getAttribute('name') ?? null);
  await page.keyboard.type('invalid');
  await page.keyboard.press('Tab');
  await expect(email).toHaveAccessibleDescription(/正しい形式で入力してください。/);
  await expect(disabled).toHaveAccessibleDescription('本人による申請では使用しません。');
  await expect(disabled).toBeDisabled();
  await expect(disabled).toHaveAccessibleName(/代理人の連絡先\s*無効/);
  await disabled.click({ force: true });
  await page.keyboard.type('attempt');
  await expect(disabled).not.toBeFocused();
  const border = (node: Element) => getComputedStyle(node).borderTopColor;
  await recordObservations(info, [
    {
      action: 'Click the visible email label: focused control name',
      expected: 'email',
      observed: focused,
    },
    {
      action: 'Type an invalid email and leave the field: aria-invalid',
      expected: 'true',
      observed: await email.getAttribute('aria-invalid'),
    },
    {
      action: 'Invalid email can still be edited',
      expected: true,
      observed: await email.isEditable(),
    },
    {
      action: 'Invalid email border',
      expected: 'rgb(236, 0, 0)',
      observed: await email.evaluate(border),
    },
    {
      action: 'Disabled field is not marked invalid',
      expected: null,
      observed: await disabled.getAttribute('aria-invalid'),
    },
    {
      action: 'Disabled field border',
      expected: 'rgb(179, 179, 179)',
      observed: await disabled.evaluate(border),
    },
    {
      action: 'Click then type on disabled contact: retained value',
      expected: 'office@example.jp',
      observed: await disabled.inputValue(),
    },
    {
      action: 'Disabled contact included in FormData',
      expected: false,
      observed: await page.$eval('form', (form) => new FormData(form).has('representative')),
    },
  ]);
});

test('native email validity, correction, readonly values and keyboard focus', async ({ page }) => {
  await page.goto('/?component=input-text');
  const email = page.getByRole('textbox', { name: /メールアドレス/ });
  const receipt = page.getByRole('textbox', { name: /受付番号/ });
  await expect(email).toHaveAccessibleDescription('申請内容の控えを受け取るアドレスです。');
  await expect(email).toHaveCSS('height', '56px');
  await expect(email).toHaveCSS('border-radius', '8px');
  await page.keyboard.press('Tab');
  await expect(email).toBeFocused();
  await expect(email).toHaveCSS('outline-width', '4px');
  await email.fill('invalid');
  await email.press('Tab');
  await expect(receipt).toBeFocused();
  await expect(receipt).not.toBeEditable();
  await expect(receipt).toHaveCSS('border-style', 'dashed');
  await expect(email).toHaveAttribute('aria-invalid', 'true');
  await expect(email).toHaveAccessibleDescription(
    /メールアドレスを正しい形式で入力してください。 申請内容/,
  );
  await email.fill('person@example.jp');
  await expect(email).not.toHaveAttribute('aria-invalid', 'true');
  await expect(email).toHaveAccessibleDescription('申請内容の控えを受け取るアドレスです。');
  expect(await page.$eval('form', (form) => Object.fromEntries(new FormData(form)))).toEqual({
    email: 'person@example.jp',
    receipt: 'A-102',
  });
});
