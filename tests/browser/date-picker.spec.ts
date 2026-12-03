import { expect, test } from '@playwright/test';

test('typed segments preserve focus, reject impossible dates and submit an ISO date', async ({
  page,
}) => {
  await page.goto('/?component=date-picker');
  const group = page.getByRole('group', { name: '来庁希望日（必須）' });
  const year = group.getByRole('textbox', { name: '年', exact: true });
  const month = group.getByRole('textbox', { name: '月', exact: true });
  const day = group.getByRole('textbox', { name: '日', exact: true });
  const hint = '例：2026年10月16日。直接入力するか、カレンダーから選択してください。';
  await expect(group).toHaveAccessibleDescription(hint);
  await expect(group.locator('div:has(> label > input[inputmode="numeric"])')).toHaveCSS(
    'height',
    '48px',
  );
  await year.fill('2025');
  await expect(year).toBeFocused();
  await year.press('End');
  await year.press('ArrowRight');
  await expect(month).toBeFocused();
  await month.press('Home');
  await month.press('ArrowLeft');
  await expect(year).toBeFocused();
  await month.fill('2');
  await day.fill('29');
  const submit = page.getByRole('button', { name: '希望日を確認' });
  await submit.click();
  await expect(year).toHaveAttribute('aria-invalid', 'true');
  await expect(year).toHaveAccessibleDescription(/実在する年月日/);
  await expect(group).toHaveAccessibleDescription(`${hint} 実在する年月日を入力してください。`);
  await year.fill('2024');
  await submit.click();
  await expect(page.getByText('来庁希望日：2024-02-29')).toBeVisible();
  await expect(group).toHaveAccessibleDescription(hint);
  await page.getByRole('checkbox', { name: '希望日を指定しない' }).check();
  await expect(year).toBeDisabled();
  await expect(group.getByRole('button')).toBeDisabled();
  await submit.click();
  await expect(page.getByText('来庁希望日：指定しない')).toBeVisible();
});

test('calendar supports month navigation, keyboard selection, clear and Escape', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date('2026-11-12T12:00:00Z'));
  await page.goto('/?component=date-picker');
  const trigger = page.getByRole('button', { name: '来庁希望日（必須）をカレンダーから選択' });
  await expect(trigger).toHaveCSS('border-radius', '6px');
  await trigger.press('Enter');
  const popup = page.getByRole('dialog', { name: '来庁希望日（必須）のカレンダー' });
  const initial = popup.getByRole('gridcell', { name: /2026年10月16日/ });
  await expect(initial).toBeFocused();
  await expect(initial).toHaveAttribute('aria-selected', 'true');
  await expect(initial.locator('span')).toHaveCSS('width', '40px');
  await initial.press('ArrowRight');
  const next = popup.getByRole('gridcell', { name: /2026年10月17日/ });
  await expect(next).toBeFocused();
  await next.press('Enter');
  await expect(popup).not.toBeVisible();
  await expect(trigger).toBeFocused();
  const fields = page.getByRole('group', { name: '来庁希望日（必須）' });
  await expect(fields.getByRole('textbox', { name: '日', exact: true })).toHaveValue('17');
  await trigger.click();
  await popup.getByRole('combobox', { name: '表示する年' }).selectOption('2027');
  await popup.getByRole('button', { name: '次の月' }).click();
  await expect(popup.getByRole('grid')).toHaveAccessibleName(/2027年11月/);
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await popup.getByRole('button', { name: '削除' }).click();
  await expect(fields.getByRole('textbox', { name: '年', exact: true })).toHaveValue('');
});

test('the modal calendar consumes an outside press, restores focus and leaves the background control untouched', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 1000 });
  await page.goto('/?component=date-picker');
  const checkbox = page.getByRole('checkbox', { name: '希望日を指定しない' });
  const trigger = page.getByRole('button', { name: '来庁希望日（必須）をカレンダーから選択' });
  await checkbox.scrollIntoViewIfNeeded();
  const box = await checkbox.boundingBox();
  if (!box) throw Error('No hit target for the outside checkbox');
  await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
  await trigger.press('Enter');
  const popup = page.getByRole('dialog', { name: '来庁希望日（必須）のカレンダー' });
  await expect(popup).toHaveAttribute('aria-modal', 'true');
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(popup).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(checkbox).not.toBeChecked();
  await checkbox.click();
  await expect(checkbox).toBeChecked();
});

test.describe('optional popup and direct input', () => {
  test.use({ timezoneId: 'Asia/Tokyo' });

  test('the popup offers only the reference years and enforces both default date boundaries', async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date('2026-11-11T17:30:00Z'));
    await page.goto('/?component=date-picker');
    const group = page.getByRole('group', { name: '来庁希望日（必須）' });
    const trigger = group.getByRole('button');
    const popup = page.getByRole('dialog');
    const year = group.getByRole('textbox', { name: '年', exact: true });
    const month = group.getByRole('textbox', { name: '月', exact: true });
    const day = group.getByRole('textbox', { name: '日', exact: true });
    await month.fill('11');
    for (const [target, enabledDays] of [
      [2025, [12, 13]],
      [2027, [11]],
    ] as const) {
      for (const candidate of [11, 12, 13]) {
        await year.fill('2026');
        await day.fill('20');
        await trigger.press('Enter');
        const select = popup.getByRole('combobox');
        await expect(select.getByRole('option')).toHaveText([
          '2025年(令和7年)',
          '2026年(令和8年)',
          '2027年(令和9年)',
        ]);
        await select.selectOption(String(target));
        const cell = popup.getByRole('gridcell', {
          name: new RegExp(`${target}年11月${candidate}日`),
        });
        if (enabledDays.some((d) => d === candidate)) {
          await expect(cell).toBeEnabled();
          await expect(cell.locator('span')).toBeVisible();
          await cell.press('Enter');
          await expect(year).toHaveValue(String(target));
          await expect(day).toHaveValue(String(candidate));
        } else {
          await expect(cell).toBeDisabled();
          await expect(cell.locator('span')).toBeHidden();
          await cell.click({ force: true });
          await expect(popup).toBeVisible();
          await expect(year).toHaveValue('2026');
          await expect(day).toHaveValue('20');
          await page.keyboard.press('Escape');
        }
        await expect(popup).toBeHidden();
        await expect(trigger).toBeFocused();
      }
    }
  });

  for (const [requested, shown, first] of [
    ['2025-03', '2025-03', '01'],
    ['2020-03', '2024-06', '15'],
    ['2030-12', '2026-06', '01'],
  ] as const) {
    test(`a ${requested} draft opens ${shown} without committing a day`, async ({ page }) => {
      await page.clock.setFixedTime(new Date('2025-06-15T03:00:00Z'));
      await page.goto('/?component=date-picker');
      const form = page.getByRole('form', { name: '来庁希望日の指定' });
      const group = form.getByRole('group');
      const year = group.getByRole('textbox', { name: '年', exact: true });
      const month = group.getByRole('textbox', { name: '月', exact: true });
      const day = group.getByRole('textbox', { name: '日', exact: true });
      const trigger = group.getByRole('button');
      await day.fill('');
      await year.fill(requested.slice(0, 4));
      await month.fill(requested.slice(5));
      await trigger.press('Enter');
      const popup = page.getByRole('dialog');
      const grid = popup.getByRole('grid', {
        name: `${shown.slice(0, 4)}年${Number(shown.slice(5))}月`,
        exact: true,
      });
      await expect(grid).toBeVisible();
      await expect(grid.getByRole('gridcell', { selected: true })).toHaveCount(0);
      const start = grid.locator(`[data-value="${shown}-${first}"]`);
      await expect(start).toBeFocused();
      await expect(start.locator('span')).toHaveCSS('outline-width', '4px');
      await expect(start.locator('span')).toHaveCSS('background-color', 'rgb(255, 212, 61)');
      await expect(day).toHaveValue('');
      expect(
        await form.evaluate((el) => el instanceof HTMLFormElement && new FormData(el).get('visit')),
      ).toBe('');
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      await expect(year).toHaveValue(requested.slice(0, 4));
      await expect(month).toHaveValue(requested.slice(5));
      await trigger.press('Enter');
      await expect(start).toBeFocused();
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Enter');
      const date = `${shown}-${String(Number(first) + 1).padStart(2, '0')}`;
      await expect(popup).toBeHidden();
      await expect(trigger).toBeFocused();
      await form.getByRole('button', { name: '希望日を確認' }).press('Enter');
      await expect(form.getByText(`来庁希望日：${date}`)).toBeVisible();
    });
  }

  for (const layout of ['consolidated', 'separated']) {
    test(`${layout} without a calendar has no trigger and submits a valid historical date`, async ({
      page,
    }) => {
      await page.clock.setFixedTime(new Date('2026-11-11T17:30:00Z'));
      await page.goto('/?component=date-picker');
      const form = page.getByRole('form', { name: 'カレンダーなしの日付入力' });
      await form.getByRole('combobox', { name: '入力欄の形式' }).selectOption(layout);
      const group = form.getByRole('group', { name: '対象日' });
      await expect(group.getByRole('button')).toHaveCount(0);
      await expect(group.locator('[aria-haspopup]')).toHaveCount(0);
      const year = group.getByRole('textbox', { name: '年', exact: true });
      await year.fill('2000');
      await year.press('End');
      await year.press('ArrowRight');
      const month = group.getByRole('textbox', { name: '月', exact: true });
      if (layout === 'separated') {
        await expect(year).toBeFocused();
        await page.keyboard.press('Tab');
      }
      await expect(month).toBeFocused();
      await month.fill('2');
      await month.press('Tab');
      const day = group.getByRole('textbox', { name: '日', exact: true });
      await expect(day).toBeFocused();
      await day.fill('29');
      await day.press('Tab');
      const submit = form.getByRole('button', { name: '対象日を確認' });
      await expect(submit).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(form.getByRole('status', { name: '送信した対象日' })).toHaveText('2000-02-29');
    });
  }
});

test.describe('standalone Calendar', () => {
  test.use({ timezoneId: 'Asia/Tokyo' });

  test('Today selects the local day from another month and Clear empties the controlled value by keyboard', async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date('2026-11-11T17:30:00Z'));
    await page.goto('/?component=date-picker');
    const calendar = page.getByRole('group', { name: '予約日の選択' });
    const value = page.getByRole('status', { name: '選択中の日付' });
    const clear = calendar.getByRole('button', { name: '削除' });
    const today = calendar.getByRole('button', { name: '今日' });
    await expect(value).toHaveText('未選択');
    await expect(calendar.getByRole('combobox')).toContainText('2026年(令和8年)');
    await calendar.getByRole('button', { name: '前の月' }).press('Enter');
    const grid = calendar.getByRole('grid', { name: /2026年10月/ });
    const day = grid.getByRole('gridcell', { name: /2026年10月31日/ });
    await day.press('Enter');
    await expect(value).toHaveText('2026-10-31');
    await day.press('ArrowRight');
    await expect(calendar.getByRole('gridcell', { name: /2026年11月1日/ })).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(day).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(clear).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(today).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(value).toHaveText('2026-11-12');
    await expect(calendar.getByRole('gridcell', { name: /2026年11月12日/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(today).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(clear).toBeFocused();
    await page.keyboard.press('Space');
    await expect(value).toHaveText('未選択');
    await expect(calendar.getByRole('gridcell', { selected: true })).toHaveCount(0);
    await expect(calendar.getByRole('grid', { name: /2026年11月/ })).toBeVisible();
    await expect(clear).toBeFocused();
  });

  test('an uncontrolled selection can be cleared; a disabled calendar or out-of-range Today cannot change it', async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date('2026-11-11T17:30:00Z'));
    await page.goto('/?component=date-picker.fixture');
    const calendar = page.getByRole('group', { name: '範囲つきカレンダー' });
    const day = calendar.getByRole('gridcell', { name: /2026年10月16日/ });
    const today = calendar.getByRole('button', { name: '今日' });
    const clear = calendar.getByRole('button', { name: '削除' });
    await expect(day).toHaveAttribute('aria-selected', 'true');
    await expect(today).toBeDisabled();
    await page.getByRole('button', { name: '無効を切り替え' }).click();
    await expect(clear).toBeDisabled();
    await expect(day).toHaveAttribute('aria-selected', 'true');
    await page.getByRole('button', { name: '無効を切り替え' }).click();
    await clear.press('Enter');
    await expect(calendar.getByRole('gridcell', { selected: true })).toHaveCount(0);
    await expect(today).toBeDisabled();
  });
});

for (const todayEnabled of [true, false]) {
  test(`Tab wraps in both directions when Today is ${todayEnabled ? 'available' : 'unavailable'}`, async ({
    page,
  }) => {
    await page.clock.setFixedTime(
      new Date(todayEnabled ? '2026-10-10T12:00:00Z' : '2026-09-10T12:00:00Z'),
    );
    await page.goto('/?component=date-picker.fixture');
    const trigger = page.getByRole('button', { name: '希望日をカレンダーから選択' });
    await trigger.press('Enter');
    const popup = page.getByRole('dialog', { name: '希望日のカレンダー' });
    const first = popup.getByRole('combobox', { name: '表示する年' });
    const last = popup.getByRole('button', { name: todayEnabled ? '今日' : '削除' });
    await last.press('Tab');
    await expect(first).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(last).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(popup).toBeHidden();
    await expect(trigger).toBeFocused();
  });
}

test('separated fields keep arrow keys within each textbox', async ({ page }) => {
  await page.goto('/?component=date-picker.fixture');
  const year = page.getByRole('textbox', { name: '年', exact: true });
  await year.press('End');
  await year.press('ArrowRight');
  await expect(year).toBeFocused();
  await year.press('Tab');
  const month = page.getByRole('textbox', { name: '月', exact: true });
  await expect(month).toBeFocused();
  await month.press('Home');
  await month.press('ArrowLeft');
  await expect(month).toBeFocused();
});

for (const readOnly of [true, false]) {
  test(`locking an open picker as ${readOnly ? 'read-only' : 'disabled'} preserves its date`, async ({
    page,
  }) => {
    await page.goto('/?component=date-picker.fixture');
    const trigger = page.getByRole('button', { name: '希望日をカレンダーから選択' });
    await trigger.click();
    const popup = page.getByRole('dialog', { name: '希望日のカレンダー' });
    await expect(popup.getByRole('button', { name: '削除' })).toBeVisible();
    const lock = page.getByRole('button', {
      name: readOnly ? '読み取り専用を切り替え' : '無効を切り替え',
    });
    // Change the prop without an outside pointer press or focus move dismissing the dialog first.
    await lock.evaluate((button) => {
      if (button instanceof HTMLButtonElement) button.click();
    });
    await expect(popup).toBeHidden();
    await expect(trigger).toBeDisabled();
    const visit = () => page.$eval('form', (form) => new FormData(form).get('visit'));
    expect(await visit()).toBe(readOnly ? '2026-10-16' : null);
    await lock.click();
    await expect(trigger).toBeEnabled();
    await expect(popup).toBeHidden();
    expect(await visit()).toBe('2026-10-16');
    await expect(page.getByRole('status', { name: '変更履歴' })).toHaveText('[]');
  });
}

test('reset uses the current range and respects a canceled native reset', async ({ page }) => {
  await page.goto('/?component=date-picker.fixture');
  const month = page.getByRole('textbox', { name: '月', exact: true });
  const form = page.locator('form');
  const changes = page.getByRole('status', { name: '変更履歴' });
  const reset = page.getByRole('button', { name: 'リセット' });
  await month.fill('11');
  await expect(changes).toHaveText('["2026-11-16"]');
  await form.evaluate((el) =>
    el.addEventListener('reset', (event) => event.preventDefault(), { once: true }),
  );
  await reset.click();
  await expect(month).toHaveValue('11');
  await expect(changes).toHaveText('["2026-11-16"]');
  await reset.click();
  await expect(month).toHaveValue('10');
  await expect(changes).toHaveText('["2026-11-16","2026-10-16"]');
  await month.fill('11');
  await page.getByRole('button', { name: '翌月以降に制限' }).click();
  expect(await page.$eval('form', (el) => el.checkValidity())).toBe(true);
  await reset.click();
  await expect(month).toHaveValue('10');
  await expect(changes).toHaveText('["2026-11-16","2026-10-16","2026-11-16",null]');
  expect(await page.$eval('form', (el) => new FormData(el).getAll('visit'))).toEqual(['']);
  expect(await page.$eval('form', (el) => el.checkValidity())).toBe(false);
  await expect(page.getByRole('group', { name: '希望日' })).toHaveAccessibleDescription(
    /2026-11-01以降/,
  );
});
