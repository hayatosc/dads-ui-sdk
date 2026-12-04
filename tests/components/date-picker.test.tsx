import { afterEach, describe, expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import DatePickerExample from '../../apps/docs/src/examples/react/date-picker';
import DatePickerFixture from '../fixtures/browser/date-picker.fixture';

function setFixedDate(year: number, month: number, day: number) {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(year, month - 1, day, 12));
}

function focusElement(element: Element) {
  if (!(element instanceof HTMLElement)) throw new Error('Expected HTMLElement');
  element.focus();
}

function nativeForm(element: Element | null) {
  if (!(element instanceof HTMLFormElement)) throw new Error('Expected HTMLFormElement');
  return element;
}

afterEach(async () => {
  vi.useRealTimers();
  await page.viewport(1280, 900);
});

test('typed segments preserve focus, reject impossible dates and submit an ISO date', async () => {
  const screen = await render(<DatePickerExample />);
  const group = screen.getByRole('group', { name: '来庁希望日（必須）' });
  const year = group.getByRole('textbox', { name: '年', exact: true });
  const month = group.getByRole('textbox', { name: '月', exact: true });
  const day = group.getByRole('textbox', { name: '日', exact: true });
  const hint = '例：2026年10月16日。直接入力するか、カレンダーから選択してください。';
  await expect.element(group).toHaveAccessibleDescription(hint);
  const fieldsRow = group.element().querySelector('div:has(> label > input[inputmode="numeric"])');
  if (!fieldsRow) throw new Error('Expected consolidated fields row');
  expect(getComputedStyle(fieldsRow).height).toBe('48px');
  await year.fill('2025');
  await expect.element(year).toHaveFocus();
  await userEvent.keyboard('{End}{ArrowRight}');
  await expect.element(month).toHaveFocus();
  await userEvent.keyboard('{Home}{ArrowLeft}');
  await expect.element(year).toHaveFocus();
  await month.fill('2');
  await day.fill('29');
  const submit = screen.getByRole('button', { name: '希望日を確認' });
  await submit.click();
  await expect.element(year).toHaveAttribute('aria-invalid', 'true');
  await expect.element(year).toHaveAccessibleDescription(/実在する年月日/);
  await expect
    .element(group)
    .toHaveAccessibleDescription(`${hint} 実在する年月日を入力してください。`);
  await year.fill('2024');
  await submit.click();
  await expect.element(screen.getByText('来庁希望日：2024-02-29')).toBeVisible();
  await expect.element(group).toHaveAccessibleDescription(hint);
  await screen.getByRole('checkbox', { name: '希望日を指定しない' }).click();
  await expect.element(year).toBeDisabled();
  await expect.element(group.getByRole('button')).toBeDisabled();
  await submit.click();
  await expect.element(screen.getByText('来庁希望日：指定しない')).toBeVisible();
});

test('calendar supports month navigation, keyboard selection, clear and Escape', async () => {
  setFixedDate(2026, 11, 12);
  const screen = await render(<DatePickerExample />);
  const trigger = screen.getByRole('button', { name: '来庁希望日（必須）をカレンダーから選択' });
  await expect.element(trigger).toHaveStyle({ borderRadius: '6px' });
  focusElement(trigger.element());
  await userEvent.keyboard('{Enter}');
  const popup = screen.getByRole('dialog', { name: '来庁希望日（必須）のカレンダー' });
  const initial = popup.getByRole('gridcell', { name: /2026年10月16日/ });
  await expect.element(initial).toHaveFocus();
  await expect.element(initial).toHaveAttribute('aria-selected', 'true');
  const initialSpan = initial.element().querySelector('span');
  if (!initialSpan) throw new Error('Expected gridcell label span');
  expect(getComputedStyle(initialSpan).width).toBe('40px');
  await userEvent.keyboard('{ArrowRight}');
  const next = popup.getByRole('gridcell', { name: /2026年10月17日/ });
  await expect.element(next).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect.element(popup).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
  const fields = screen.getByRole('group', { name: '来庁希望日（必須）' });
  await expect.element(fields.getByRole('textbox', { name: '日', exact: true })).toHaveValue('17');
  await trigger.click();
  await popup.getByRole('combobox', { name: '表示する年' }).selectOptions('2027');
  await popup.getByRole('button', { name: '次の月' }).click();
  await expect.element(popup.getByRole('grid')).toHaveAccessibleName(/2027年11月/);
  await userEvent.keyboard('{Escape}');
  await expect.element(trigger).toHaveFocus();
  await trigger.click();
  await popup.getByRole('button', { name: '削除' }).click();
  await expect.element(fields.getByRole('textbox', { name: '年', exact: true })).toHaveValue('');
});

test('the modal calendar consumes an outside press, restores focus and leaves the background control untouched', async () => {
  await page.viewport(1280, 1000);
  const screen = await render(<DatePickerExample />);
  const checkbox = screen.getByRole('checkbox', { name: '希望日を指定しない' });
  const trigger = screen.getByRole('button', { name: '来庁希望日（必須）をカレンダーから選択' });
  checkbox.element().scrollIntoView();
  await expect.element(trigger).toHaveAttribute('aria-haspopup', 'dialog');
  focusElement(trigger.element());
  await userEvent.keyboard('{Enter}');
  const popup = screen.getByRole('dialog', { name: '来庁希望日（必須）のカレンダー' });
  await expect.element(popup).toHaveAttribute('aria-modal', 'true');
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
  await checkbox.click({ force: true });
  await expect.element(popup).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect.element(checkbox).not.toBeChecked();
  await checkbox.click();
  await expect.element(checkbox).toBeChecked();
});

describe('optional popup and direct input', () => {
  test('the popup offers only the reference years and enforces both default date boundaries', async () => {
    setFixedDate(2026, 11, 12);
    const screen = await render(<DatePickerExample />);
    const group = screen.getByRole('group', { name: '来庁希望日（必須）' });
    const trigger = group.getByRole('button');
    const popup = screen.getByRole('dialog');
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
        focusElement(trigger.element());
        await userEvent.keyboard('{Enter}');
        const select = popup.getByRole('combobox');
        expect(
          select
            .getByRole('option')
            .elements()
            .map((option) => option.textContent),
        ).toEqual(['2025年(令和7年)', '2026年(令和8年)', '2027年(令和9年)']);
        await select.selectOptions(String(target));
        const cell = popup.getByRole('gridcell', {
          name: new RegExp(`${target}年11月${candidate}日`),
        });
        const cellSpan = cell.element().querySelector('span');
        if (!cellSpan) throw new Error('Expected gridcell label span');
        if (enabledDays.some((d) => d === candidate)) {
          await expect.element(cell).toBeEnabled();
          expect(cellSpan).toBeVisible();
          focusElement(cell.element());
          await userEvent.keyboard('{Enter}');
          await expect.element(year).toHaveValue(String(target));
          await expect.element(day).toHaveValue(String(candidate));
        } else {
          await expect.element(cell).toBeDisabled();
          expect(cellSpan).not.toBeVisible();
          await cell.click({ force: true });
          await expect.element(popup).toBeVisible();
          await expect.element(year).toHaveValue('2026');
          await expect.element(day).toHaveValue('20');
          await userEvent.keyboard('{Escape}');
        }
        await expect.element(popup).not.toBeInTheDocument();
        await expect.element(trigger).toHaveFocus();
      }
    }
  });

  for (const [requested, shown, first] of [
    ['2025-03', '2025-03', '01'],
    ['2020-03', '2024-06', '15'],
    ['2030-12', '2026-06', '01'],
  ] as const) {
    test(`a ${requested} draft opens ${shown} without committing a day`, async () => {
      setFixedDate(2025, 6, 15);
      const screen = await render(<DatePickerExample />);
      const form = screen.getByRole('form', { name: '来庁希望日の指定' });
      const group = form.getByRole('group');
      const year = group.getByRole('textbox', { name: '年', exact: true });
      const month = group.getByRole('textbox', { name: '月', exact: true });
      const day = group.getByRole('textbox', { name: '日', exact: true });
      const trigger = group.getByRole('button');
      await day.fill('');
      await year.fill(requested.slice(0, 4));
      await month.fill(requested.slice(5));
      focusElement(trigger.element());
      await userEvent.keyboard('{Enter}');
      const popup = screen.getByRole('dialog');
      const grid = popup.getByRole('grid', {
        name: `${shown.slice(0, 4)}年${Number(shown.slice(5))}月`,
        exact: true,
      });
      await expect.element(grid).toBeVisible();
      expect(grid.getByRole('gridcell', { selected: true }).elements()).toHaveLength(0);
      const start = grid.element().querySelector(`[data-value="${shown}-${first}"]`);
      if (!(start instanceof HTMLElement)) throw new Error('Expected starting calendar cell');
      await expect.poll(() => document.activeElement).toBe(start);
      const startSpan = start.querySelector('span');
      if (!startSpan) throw new Error('Expected cell label span');
      expect(getComputedStyle(startSpan).outlineWidth).toBe('4px');
      expect(getComputedStyle(startSpan).backgroundColor).toBe('rgb(255, 212, 61)');
      await expect.element(day).toHaveValue('');
      expect(new FormData(nativeForm(form.element())).get('visit')).toBe('');
      await userEvent.keyboard('{Escape}');
      await expect.element(trigger).toHaveFocus();
      await expect.element(year).toHaveValue(requested.slice(0, 4));
      await expect.element(month).toHaveValue(requested.slice(5));
      await userEvent.keyboard('{Enter}');
      await expect
        .poll(() => grid.element().querySelector(`[data-value="${shown}-${first}"]`))
        .toBe(document.activeElement);
      await userEvent.keyboard('{ArrowRight}');
      await userEvent.keyboard('{Enter}');
      const date = `${shown}-${String(Number(first) + 1).padStart(2, '0')}`;
      await expect.element(popup).not.toBeInTheDocument();
      await expect.element(trigger).toHaveFocus();
      const submit = form.getByRole('button', { name: '希望日を確認' });
      focusElement(submit.element());
      await userEvent.keyboard('{Enter}');
      await expect.element(form.getByText(`来庁希望日：${date}`)).toBeVisible();
    });
  }

  for (const layout of ['consolidated', 'separated']) {
    test(`${layout} without a calendar has no trigger and submits a valid historical date`, async () => {
      setFixedDate(2026, 11, 12);
      const screen = await render(<DatePickerExample />);
      const form = screen.getByRole('form', { name: 'カレンダーなしの日付入力' });
      await form.getByRole('combobox', { name: '入力欄の形式' }).selectOptions(layout);
      const group = form.getByRole('group', { name: '対象日' });
      expect(group.getByRole('button').elements()).toHaveLength(0);
      expect(group.element().querySelectorAll('[aria-haspopup]')).toHaveLength(0);
      const year = group.getByRole('textbox', { name: '年', exact: true });
      await year.fill('2000');
      await userEvent.keyboard('{End}{ArrowRight}');
      const month = group.getByRole('textbox', { name: '月', exact: true });
      if (layout === 'separated') {
        await expect.element(year).toHaveFocus();
        await userEvent.tab();
      }
      await expect.element(month).toHaveFocus();
      await month.fill('2');
      await userEvent.tab();
      const day = group.getByRole('textbox', { name: '日', exact: true });
      await expect.element(day).toHaveFocus();
      await day.fill('29');
      await userEvent.tab();
      const submit = form.getByRole('button', { name: '対象日を確認' });
      await expect.element(submit).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      await expect
        .element(form.getByRole('status', { name: '送信した対象日' }))
        .toHaveTextContent('2000-02-29');
    });
  }
});

describe('standalone Calendar', () => {
  test('Today selects the local day from another month and Clear empties the controlled value by keyboard', async () => {
    setFixedDate(2026, 11, 12);
    const screen = await render(<DatePickerExample />);
    const calendar = screen.getByRole('group', { name: '予約日の選択' });
    const value = screen.getByRole('status', { name: '選択中の日付' });
    const clear = calendar.getByRole('button', { name: '削除' });
    const today = calendar.getByRole('button', { name: '今日' });
    await expect.element(value).toHaveTextContent('未選択');
    await expect
      .poll(() => calendar.getByRole('combobox').element().textContent)
      .toContain('2026年(令和8年)');
    focusElement(calendar.getByRole('button', { name: '前の月' }).element());
    await userEvent.keyboard('{Enter}');
    const grid = calendar.getByRole('grid', { name: /2026年10月/ });
    const day = grid.getByRole('gridcell', { name: /2026年10月31日/ });
    focusElement(day.element());
    await userEvent.keyboard('{Enter}');
    await expect.element(value).toHaveTextContent('2026-10-31');
    await userEvent.keyboard('{ArrowRight}');
    await expect.element(calendar.getByRole('gridcell', { name: /2026年11月1日/ })).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect.element(day).toHaveFocus();
    await userEvent.tab();
    await expect.element(clear).toHaveFocus();
    await userEvent.tab();
    await expect.element(today).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect.element(value).toHaveTextContent('2026-11-12');
    await expect
      .element(calendar.getByRole('gridcell', { name: /2026年11月12日/ }))
      .toHaveAttribute('aria-selected', 'true');
    await expect.element(today).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect.element(clear).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect.element(value).toHaveTextContent('未選択');
    expect(calendar.getByRole('gridcell', { selected: true }).elements()).toHaveLength(0);
    await expect.element(calendar.getByRole('grid', { name: /2026年11月/ })).toBeVisible();
    await expect.element(clear).toHaveFocus();
  });

  test('an uncontrolled selection can be cleared; a disabled calendar or out-of-range Today cannot change it', async () => {
    setFixedDate(2026, 11, 12);
    const screen = await render(<DatePickerFixture />);
    const calendar = screen.getByRole('group', { name: '範囲つきカレンダー' });
    const day = calendar.getByRole('gridcell', { name: /2026年10月16日/ });
    const today = calendar.getByRole('button', { name: '今日' });
    const clear = calendar.getByRole('button', { name: '削除' });
    await expect.element(day).toHaveAttribute('aria-selected', 'true');
    await expect.element(today).toBeDisabled();
    await screen.getByRole('button', { name: '無効を切り替え' }).click();
    await expect.element(clear).toBeDisabled();
    await expect.element(day).toHaveAttribute('aria-selected', 'true');
    await screen.getByRole('button', { name: '無効を切り替え' }).click();
    focusElement(clear.element());
    await userEvent.keyboard('{Enter}');
    expect(calendar.getByRole('gridcell', { selected: true }).elements()).toHaveLength(0);
    await expect.element(today).toBeDisabled();
  });
});

for (const todayEnabled of [true, false]) {
  test(`Tab wraps in both directions when Today is ${todayEnabled ? 'available' : 'unavailable'}`, async () => {
    setFixedDate(2026, todayEnabled ? 10 : 9, 10);
    const screen = await render(<DatePickerFixture />);
    const trigger = screen.getByRole('button', { name: '希望日をカレンダーから選択' });
    focusElement(trigger.element());
    await userEvent.keyboard('{Enter}');
    const popup = screen.getByRole('dialog', { name: '希望日のカレンダー' });
    const first = popup.getByRole('combobox', { name: '表示する年' });
    const last = popup.getByRole('button', { name: todayEnabled ? '今日' : '削除' });
    focusElement(last.element());
    await userEvent.tab();
    await expect.element(first).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect.element(last).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect.element(popup).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
  });
}

test('separated fields keep arrow keys within each textbox', async () => {
  const screen = await render(<DatePickerFixture />);
  const year = screen.getByRole('textbox', { name: '年', exact: true });
  focusElement(year.element());
  await userEvent.keyboard('{End}{ArrowRight}');
  await expect.element(year).toHaveFocus();
  await userEvent.tab();
  const month = screen.getByRole('textbox', { name: '月', exact: true });
  await expect.element(month).toHaveFocus();
  await userEvent.keyboard('{Home}{ArrowLeft}');
  await expect.element(month).toHaveFocus();
});

for (const readOnly of [true, false]) {
  test(`locking an open picker as ${readOnly ? 'read-only' : 'disabled'} preserves its date`, async () => {
    const screen = await render(<DatePickerFixture />);
    const trigger = screen.getByRole('button', { name: '希望日をカレンダーから選択' });
    await trigger.click();
    const popup = screen.getByRole('dialog', { name: '希望日のカレンダー' });
    await expect.element(popup.getByRole('button', { name: '削除' })).toBeVisible();
    const lock = screen.getByRole('button', {
      name: readOnly ? '読み取り専用を切り替え' : '無効を切り替え',
    });
    // Change the prop without an outside pointer press or focus move dismissing the dialog first.
    const lockButton = lock.element();
    if (!(lockButton instanceof HTMLButtonElement)) throw new Error('Expected button');
    lockButton.click();
    await expect.element(popup).not.toBeInTheDocument();
    await expect.element(trigger).toBeDisabled();
    const form = nativeForm(screen.container.querySelector('form'));
    const visit = () => new FormData(form).get('visit');
    expect(visit()).toBe(readOnly ? '2026-10-16' : null);
    await lock.click();
    await expect.element(trigger).toBeEnabled();
    await expect.element(popup).not.toBeInTheDocument();
    expect(visit()).toBe('2026-10-16');
    await expect.element(screen.getByRole('status', { name: '変更履歴' })).toHaveTextContent('[]');
  });
}

test('reset uses the current range and respects a canceled native reset', async () => {
  const screen = await render(<DatePickerFixture />);
  const month = screen.getByRole('textbox', { name: '月', exact: true });
  const form = nativeForm(screen.container.querySelector('form'));
  const changes = screen.getByRole('status', { name: '変更履歴' });
  const reset = screen.getByRole('button', { name: 'リセット' });
  await month.fill('11');
  await expect.element(changes).toHaveTextContent('["2026-11-16"]');
  form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  await reset.click();
  await expect.element(month).toHaveValue('11');
  await expect.element(changes).toHaveTextContent('["2026-11-16"]');
  await reset.click();
  await expect.element(month).toHaveValue('10');
  await expect.element(changes).toHaveTextContent('["2026-11-16","2026-10-16"]');
  await month.fill('11');
  await screen.getByRole('button', { name: '翌月以降に制限' }).click();
  expect(form.checkValidity()).toBe(true);
  await reset.click();
  await expect.element(month).toHaveValue('10');
  await expect.element(changes).toHaveTextContent('["2026-11-16","2026-10-16","2026-11-16",null]');
  await expect.poll(() => new FormData(form).getAll('visit')).toEqual(['']);
  await expect.poll(() => form.checkValidity()).toBe(false);
  await expect
    .element(screen.getByRole('group', { name: '希望日' }))
    .toHaveAccessibleDescription(/2026-11-01以降/);
});
