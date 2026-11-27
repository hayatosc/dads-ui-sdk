import { expect, test } from '@playwright/test';
import { recordObservations, submittedText } from '../support/observations';

test('a disabled select, not just a disabled option, skips focus, rejects choice changes and is omitted on submission', async ({
  page,
}, info) => {
  await page.goto('/?component=select');
  const enabled = page.getByRole('combobox', { name: /都道府県/ });
  const disabled = page.getByRole('combobox', { name: '相談方法' });
  await expect(disabled).toBeDisabled();
  await expect(disabled).toHaveAccessibleName(/相談方法\s*無効/);
  await expect(disabled.getByRole('option', { name: 'オンライン' })).toHaveCount(1);
  await expect(disabled).toHaveAccessibleDescription('現在、相談の受付を休止しています。');
  await page.keyboard.press('Tab');
  await expect(enabled).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: '部品の一覧に戻る' })).toBeFocused();
  const next = await page.evaluate(() => document.activeElement?.textContent ?? null);
  await disabled.click({ force: true });
  await page.keyboard.press('ArrowDown');
  await expect(disabled).not.toBeFocused();
  await recordObservations(info, [
    {
      action: 'Down on the enabled select: submitted preference',
      expected: 'tokyo',
      observed: await page.$eval('form', submittedText, 'prefecture'),
    },
    {
      action: 'Tab from the enabled select skips the disabled control',
      expected: '部品の一覧に戻る',
      observed: next,
    },
    {
      action: 'Native select itself is disabled',
      expected: true,
      observed: await disabled.isDisabled(),
    },
    {
      action: 'Click the disabled select then press Down: value',
      expected: 'counter',
      observed: await disabled.inputValue(),
    },
    {
      action: 'Disabled selection included in FormData',
      expected: false,
      observed: await page.$eval('form', (form) => new FormData(form).has('consultation')),
    },
  ]);
});

test('native selection supports grouped options, validity and keyboard selection', async ({
  page,
}) => {
  await page.goto('/?component=select');
  const field = page.getByRole('combobox', { name: /都道府県/ });
  await expect(field).toHaveAccessibleDescription('お住まいの地域を選んでください。');
  await expect(field).toHaveCSS('height', '56px');
  await expect(field).toHaveCSS('padding-right', '40px');
  await expect(field.locator('optgroup[label="近畿"] option[value="osaka"]')).toBeDisabled();
  await page.keyboard.press('Tab');
  await expect(field).toBeFocused();
  await expect(field).toHaveCSS('outline-width', '4px');
  await field.press('Tab');
  await expect(field).toHaveAttribute('aria-invalid', 'true');
  await expect(field).toHaveAccessibleDescription(/都道府県を選択してください。 お住まい/);
  await field.focus();
  await field.press('ArrowDown');
  await expect(field).toHaveValue('tokyo');
  await expect(field).not.toHaveAttribute('aria-invalid', 'true');
  expect(await page.$eval('form', (form) => new FormData(form).get('prefecture'))).toBe('tokyo');
});
