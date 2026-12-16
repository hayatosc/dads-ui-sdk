import { afterEach, expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { SearchBox } from '@dads-ui/react/search-box';
import SearchBoxExample from '../../apps/docs/src/examples/react/search-box';

afterEach(async () => {
  await page.viewport(1280, 900);
});

test('submits the search term, scope and expanded detail options with real results', async () => {
  await page.viewport(1280, 900);
  const screen = await render(<SearchBoxExample />);
  const form = screen.getByRole('search', { name: '資料検索' });
  const query = form.getByRole('searchbox', { name: '資料を検索' });
  const scope = form.getByRole('combobox', { name: '検索対象' });
  await expect.element(query).toHaveStyle({ paddingLeft: '48px', height: '56px' });
  await expect.element(scope).toHaveStyle({ width: '160px' });
  await expect.element(query).toHaveAccessibleDescription('資料名の一部を入力してください。');
  query.element().focus();
  await userEvent.keyboard('{Enter}');
  await expect.element(query).toHaveAttribute('aria-invalid', 'true');
  await expect.element(query).toHaveAccessibleDescription(/検索語を入力してください。 資料名/);
  await query.fill('申請');
  await expect.element(query).not.toHaveAttribute('aria-invalid', 'true');
  await scope.selectOptions('form');
  query.element().focus();
  await userEvent.keyboard('{Enter}');
  await expect.element(screen.getByRole('heading', { name: '検索結果：2件' })).toBeVisible();
  const disclosure = form.getByText('詳細検索', { exact: true });
  disclosure.element().focus();
  await userEvent.keyboard(' ');
  const current = form.getByRole('checkbox', { name: '現行の資料のみ' });
  await current.click();
  await form.getByRole('button', { name: '検索', exact: true }).click();
  const results = screen.getByRole('region', { name: '検索結果' });
  expect(
    results
      .getByRole('listitem')
      .elements()
      .map((item) => item.textContent),
  ).toEqual(['申請書様式']);
  await form.getByRole('button', { name: '検索条件をクリア' }).click();
  await expect.element(query).toHaveValue('');
  await expect.element(current).not.toBeChecked();
  await expect.element(scope).toHaveValue('');
  expect(results.elements()).toHaveLength(0);
});

for (const submitWith of ['Enter', 'button'] as const) {
  test(`a narrow form with details open submits the typed query by ${submitWith}`, async () => {
    await page.viewport(320, 640);
    const screen = await render(<SearchBoxExample />);
    const form = screen.getByRole('search', { name: '資料検索' });
    const query = form.getByRole('searchbox', { name: '資料を検索' });
    const submit = form.getByRole('button', { name: '検索', exact: true });
    await expect.element(query).toHaveStyle({ height: '56px' });
    await expect.element(submit).toBeInViewport();
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
    await form.getByText('詳細検索', { exact: true }).click();
    await userEvent.type(query, '手引きx');
    await userEvent.keyboard('{Backspace}');
    await expect.element(query).toHaveFocus();
    await expect.element(query).toHaveValue('手引き');
    expect(screen.getByRole('region', { name: '検索結果' }).elements()).toHaveLength(0);
    const formNode = form.element();
    if (!(formNode instanceof HTMLFormElement)) throw new Error('Expected a native form');
    formNode.addEventListener(
      'formdata',
      (event) => {
        const term = event.formData.get('q');
        if (typeof term === 'string') formNode.dataset.submittedQuery = term;
      },
      { once: true },
    );
    if (submitWith === 'Enter') await userEvent.keyboard('{Enter}');
    else await submit.click();
    await expect.element(form).toHaveAttribute('data-submitted-query', '手引き');
    expect(
      screen
        .getByRole('region', { name: '検索結果' })
        .getByRole('listitem')
        .elements()
        .map((item) => item.textContent),
    ).toEqual(['申請の手引き']);
  });
}

test('React: keyword shortcuts search without submitting or replacing the draft', async () => {
  await page.viewport(320, 750);
  const screen = await render(<SearchBoxExample />);
  const form = screen.getByRole('search', { name: '資料検索' });
  const query = form.getByRole('searchbox', { name: '資料を検索' });
  const scope = form.getByRole('combobox', { name: '検索対象' });
  await query.fill('申請');
  await scope.selectOptions('form');

  const shortcuts = form.getByRole('list', { name: 'よくある検索' });
  const forms = shortcuts.getByRole('button', { name: '申請書' });
  const guides = shortcuts.getByRole('button', { name: '手引き' });
  const resultTexts = () =>
    screen
      .getByRole('region', { name: '検索結果' })
      .getByRole('listitem')
      .elements()
      .map((item) => item.textContent);
  form.getByRole('button', { name: '検索', exact: true }).element().focus();
  await userEvent.tab();
  await expect.element(forms).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect.poll(resultTexts).toEqual(['申請書様式', '旧申請書様式']);
  await userEvent.tab();
  await expect.element(guides).toHaveFocus();
  await userEvent.keyboard(' ');
  await expect.poll(resultTexts).toEqual(['申請の手引き']);
  await expect.element(guides).toHaveFocus();
  await expect.element(query).toHaveValue('申請');
  await expect.element(scope).toHaveValue('form');

  query.element().focus();
  await userEvent.keyboard('{Enter}');
  await expect.poll(resultTexts).toEqual(['申請書様式', '旧申請書様式']);
});

test('a disabled or read-only query says so in its label, like the Vue SearchBox', async () => {
  const screen = await render(
    <>
      <SearchBox label="資料を検索" query={{ disabled: true }} />
      <SearchBox label="履歴を検索" query={{ readOnly: true }} />
    </>,
  );
  await expect.element(screen.getByRole('searchbox', { name: '資料を検索 無効' })).toBeDisabled();
  await expect
    .element(screen.getByRole('searchbox', { name: '履歴を検索 編集不可' }))
    .toHaveAttribute('readonly');
});
