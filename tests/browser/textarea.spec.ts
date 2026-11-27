import { expect, test } from '@playwright/test';
import { recordObservations, submittedText } from '../support/observations';

test('disabled textarea skips Tab and refuses a physical click and typing; only the enabled note is submitted', async ({
  page,
}, info) => {
  await page.goto('/?component=textarea');
  const enabled = page.getByRole('textbox', { name: '問い合わせ内容（100文字以内）' });
  const disabled = page.getByRole('textbox', { name: '追加の連絡事項' });
  const original = '受付済み\n担当者が確認中です。';
  await expect(disabled).toBeDisabled();
  await expect(disabled).toHaveAccessibleName(/追加の連絡事項\s*無効/);
  await expect(disabled).toHaveValue(original);
  await expect(disabled).toHaveAccessibleDescription('追加受付の期間外です。');
  await enabled.fill('転居\n届出');
  await enabled.press('Tab');
  await expect(page.getByRole('link', { name: '部品の一覧に戻る' })).toBeFocused();
  const next = await page.evaluate(() => document.activeElement?.textContent ?? null);
  await disabled.click({ force: true });
  await page.keyboard.type('attempt');
  await page.keyboard.press('Backspace');
  await expect(disabled).not.toBeFocused();
  await recordObservations(info, [
    {
      action: 'Tab from the editable note skips the disabled textarea',
      expected: '部品の一覧に戻る',
      observed: next,
    },
    {
      action: 'Native disabled textarea is editable',
      expected: false,
      observed: await disabled.isEditable(),
    },
    {
      action: 'Click then type and backspace in the disabled textarea: value',
      expected: original,
      observed: await disabled.inputValue(),
    },
    {
      action: 'Enabled note in FormData retains its line break',
      expected: '転居\n届出',
      observed: await page.$eval('form', submittedText, 'note'),
    },
    {
      action: 'Disabled textarea included in FormData',
      expected: false,
      observed: await page.$eval('form', (form) => new FormData(form).has('followup')),
    },
  ]);
});
