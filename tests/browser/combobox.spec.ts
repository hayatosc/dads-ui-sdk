import { expect, test } from '@playwright/test';

test('searchable selection accepts only options and restores keyboard focus', async ({ page }) => {
  await page.goto('/?component=combobox');
  const trigger = page.getByRole('button', { name: /^受付窓口 / });
  await expect(trigger).toHaveCSS('min-height', '48px');
  await expect(trigger).toHaveCSS('border-radius', '8px');
  await expect(trigger).toHaveAccessibleName('受付窓口 選択してください');
  await page.keyboard.press('Tab');
  await expect(trigger).toBeFocused();
  await trigger.press('Enter');
  const search = page.getByRole('combobox', { name: '受付窓口の候補を検索' });
  await expect(search).toBeFocused();
  await search.fill('東京');
  const list = page.getByRole('listbox', { name: '受付窓口の候補' });
  await expect(list.getByRole('option')).toHaveCount(1);
  await search.press('ArrowDown');
  await search.press('Enter');
  await expect(trigger).toHaveAccessibleName('受付窓口 東京窓口');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await search.fill('横浜');
  await expect(page.getByText('該当する候補はありません。')).toBeVisible();
  await search.press('Escape');
  await page.getByRole('button', { name: '入力内容を確認' }).click();
  await expect(page.getByText('東京窓口／未入力')).toBeVisible();
});

test('suggestion offers matching options and submits unlisted text', async ({ page }) => {
  await page.goto('/?component=combobox');
  const input = page.getByRole('combobox', { name: '相談内容', exact: true });
  await input.fill('支援');
  await expect(page.getByRole('option')).toHaveCount(2);
  await page.getByRole('option', { name: '子育て支援' }).click();
  await expect(input).toHaveValue('子育て支援');
  await input.fill('登校について');
  await input.press('Enter');
  await page.getByRole('button', { name: '入力内容を確認' }).click();
  await expect(page.getByText('未選択／登校について')).toBeVisible();
});

// Bundle the prop-driven fixture against the installed adapter, without shipping a test route in the catalogue.
test.describe('native form integration', () => {
  const fixture = '/?component=combobox.fixture';

  for (const control of ['controlled', 'uncontrolled']) {
    test(`${control} selection rejects an unlisted default and a removed choice`, async ({
      page,
    }) => {
      await page.goto(`${fixture}&${control}&default=Unlisted`);
      const trigger = page.getByRole('button', { name: /^Choice / });
      const submit = page.getByRole('button', { name: 'Submit' });
      const search = page.getByRole('combobox');
      const formEntries = () =>
        page.locator('form').evaluate((form: HTMLFormElement) => [...new FormData(form)]);
      await expect(trigger).toHaveAccessibleName('Choice 選択してください');
      await expect.poll(formEntries).toEqual([['choice', '']]);
      await submit.click();
      await expect(page.locator('output')).toHaveText('Not submitted');
      await expect(trigger).toBeFocused();
      await trigger.press('Enter');
      await search.fill('A');
      await search.press('ArrowDown');
      await search.press('Enter');
      await expect(trigger).toHaveAccessibleName('Choice A');
      await expect.poll(formEntries).toEqual([['choice', 'A']]);

      await trigger.press('Enter');
      await search.fill('B');
      await search.press('Backspace');
      await expect(search).toHaveValue('');
      await search.press('Tab');
      await expect(search).not.toBeVisible();
      await expect(trigger).toHaveAccessibleName('Choice A');
      await submit.click();
      await expect(page.locator('output')).toHaveText('[["choice","A"]]');

      await page.getByRole('button', { name: 'Remove A' }).click();
      await expect(trigger).toHaveAccessibleName('Choice 選択してください');
      await expect.poll(formEntries).toEqual([['choice', '']]);
      await submit.click();
      await expect(trigger).toBeFocused();
      await expect(page.locator('output')).toHaveText('[["choice","A"]]');
    });

    test(`${control} selection resets only to an available default`, async ({ page }) => {
      await page.goto(`${fixture}&${control}&default=A`);
      const trigger = page.getByRole('button', { name: /^Choice / });
      const chooseB = async () => {
        await trigger.click();
        await page.getByRole('option', { name: 'B', exact: true }).click();
        await expect(trigger).toHaveAccessibleName('Choice B');
      };
      const reset = page.getByRole('button', { name: 'Reset' });
      await chooseB();
      await reset.click();
      await expect(trigger).toHaveAccessibleName('Choice A');
      await chooseB();
      await page.getByRole('button', { name: 'Remove A' }).click();
      await reset.click();
      await expect(trigger).toHaveAccessibleName('Choice 選択してください');
      await expect
        .poll(() =>
          page
            .locator('form')
            .evaluate((form: HTMLFormElement) => [
              form.checkValidity(),
              new FormData(form).get('choice'),
            ]),
        )
        .toEqual([false, '']);
    });

    test(`${control} suggestion submits the focused draft and resets to its default`, async ({
      page,
    }) => {
      await page.goto(`${fixture}&${control}&suggestion&default=Previous`);
      const input = page.getByRole('combobox', { name: 'Choice' });
      const form = page.locator('form');
      await expect(input).toHaveValue('Previous');
      await input.fill('Free text');
      await form.evaluate((el: HTMLFormElement) => el.requestSubmit());
      await expect(page.locator('output')).toHaveText('[["choice","Free text"]]');
      await expect(input).toBeFocused();
      await input.fill('');
      await form.evaluate((el: HTMLFormElement) => el.requestSubmit());
      await expect(input).toBeFocused();
      await expect(page.locator('output')).toHaveText('[["choice","Free text"]]');
      await form.evaluate((el: HTMLFormElement) => el.reset());
      await expect(input).toHaveValue('Previous');
      await expect
        .poll(() => form.evaluate((el: HTMLFormElement) => [...new FormData(el)]))
        .toEqual([['choice', 'Previous']]);
    });
  }

  for (const mode of ['selection', 'suggestion']) {
    for (const disabledBy of ['prop', 'fieldset']) {
      test(`${mode} disabled by ${disabledBy} is omitted and does not block submission`, async ({
        page,
      }) => {
        await page.goto(`${fixture}&${mode}&${disabledBy}`);
        const visibleControl =
          mode === 'selection'
            ? page.getByRole('button', { name: /^Choice / })
            : page.getByRole('combobox');
        const toggle = page.getByRole('button', { name: 'Toggle disabled' });
        await toggle.click();
        await expect(visibleControl).toBeDisabled();
        await page.getByRole('button', { name: 'Submit' }).click();
        await expect(page.locator('output')).toHaveText('[]');
        await toggle.click();
        await expect(visibleControl).toBeEnabled();
        await page.getByRole('button', { name: 'Submit' }).click();
        await expect(visibleControl).toBeFocused();
        await expect(page.locator('output')).toHaveText('[]');
      });
    }
  }
});
