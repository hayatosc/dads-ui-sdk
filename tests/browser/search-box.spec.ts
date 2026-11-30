import { expect, test } from '@playwright/test';

test('submits the search term, scope and expanded detail options with real results', async ({
  page,
}) => {
  await page.goto('/?component=search-box');
  const form = page.getByRole('search', { name: '資料検索' });
  const query = form.getByRole('searchbox', { name: '資料を検索' });
  const scope = form.getByRole('combobox', { name: '検索対象' });
  await expect(query).toHaveCSS('padding-left', '48px');
  await expect(query).toHaveCSS('height', '56px');
  await expect(scope).toHaveCSS('width', '160px');
  await expect(query).toHaveAccessibleDescription('資料名の一部を入力してください。');
  await query.press('Enter');
  await expect(query).toHaveAttribute('aria-invalid', 'true');
  await expect(query).toHaveAccessibleDescription(/検索語を入力してください。 資料名/);
  await query.fill('申請');
  await expect(query).not.toHaveAttribute('aria-invalid', 'true');
  await scope.selectOption('form');
  await query.press('Enter');
  await expect(page.getByRole('heading', { name: '検索結果：2件' })).toBeVisible();
  const disclosure = form.getByText('詳細検索', { exact: true });
  await disclosure.press('Space');
  const current = form.getByRole('checkbox', { name: '現行の資料のみ' });
  await current.check();
  await form.getByRole('button', { name: '検索', exact: true }).click();
  const results = page.getByRole('region', { name: '検索結果' });
  await expect(results.getByRole('listitem')).toHaveText(['申請書様式']);
  await form.getByRole('button', { name: '検索条件をクリア' }).click();
  await expect(query).toHaveValue('');
  await expect(current).not.toBeChecked();
  await expect(scope).toHaveValue('');
  await expect(results).toHaveCount(0);
});

for (const submitWith of ['Enter', 'button']) {
  test(`a narrow form with details open submits the typed query by ${submitWith}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/?component=search-box');
    const form = page.getByRole('search', { name: '資料検索' });
    const query = form.getByRole('searchbox', { name: '資料を検索' });
    const submit = form.getByRole('button', { name: '検索', exact: true });
    await expect(query).toHaveCSS('height', '56px');
    await expect(submit).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
    await form.getByText('詳細検索', { exact: true }).click();
    await query.pressSequentially('手引きx');
    await page.keyboard.press('Backspace');
    await expect(query).toBeFocused();
    await expect(query).toHaveValue('手引き');
    await expect(page.getByRole('region', { name: '検索結果' })).toHaveCount(0);
    await page.$eval('form', (element) =>
      element.addEventListener(
        'formdata',
        (event) => {
          const term = event.formData.get('q');
          if (typeof term === 'string') element.dataset.submittedQuery = term;
        },
        { once: true },
      ),
    );
    if (submitWith === 'Enter') await page.keyboard.press('Enter');
    else await submit.click();
    await expect(form).toHaveAttribute('data-submitted-query', '手引き');
    await expect(page.getByRole('region', { name: '検索結果' }).getByRole('listitem')).toHaveText([
      '申請の手引き',
    ]);
  });
}

for (const [framework, route] of [
  ['React', '/'],
  ['Vue', '/vue/'],
]) {
  test(`${framework}: keyword shortcuts search without submitting or replacing the draft`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 750 });
    await page.goto(`${route}?component=search-box`);
    const form = page.getByRole('search', { name: '資料検索' });
    const query = form.getByRole('searchbox', { name: '資料を検索' });
    await query.fill('申請');
    await form.getByRole('combobox', { name: '検索対象' }).selectOption('form');

    const shortcuts = form.getByRole('list', { name: 'よくある検索' });
    const forms = shortcuts.getByRole('button', { name: '申請書' });
    const guides = shortcuts.getByRole('button', { name: '手引き' });
    const results = page.getByRole('region', { name: '検索結果' }).getByRole('listitem');
    await form.getByRole('button', { name: '検索', exact: true }).focus();
    await page.keyboard.press('Tab');
    await expect(forms).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(results).toHaveText(['申請書様式', '旧申請書様式']);
    await page.keyboard.press('Tab');
    await expect(guides).toBeFocused();
    await page.keyboard.press('Space');
    await expect(results).toHaveText(['申請の手引き']);
    await expect(guides).toBeFocused();
    await expect(query).toHaveValue('申請');
    await expect(form.getByRole('combobox', { name: '検索対象' })).toHaveValue('form');

    await query.press('Enter');
    await expect(results).toHaveText(['申請書様式', '旧申請書様式']);
  });
}
