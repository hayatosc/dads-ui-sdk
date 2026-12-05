import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { h, nextTick, shallowRef } from 'vue';
import { render } from 'vitest-browser-vue';
import { DatePicker, Calendar } from '@dads-ui/vue/date-picker';
import Example from '../../apps/docs/src/examples/vue/date-picker.vue';
import DatePickerReadonly from './DatePickerReadonly.vue';

function fixedToday() {
  vi.setSystemTime(new Date(2025, 5, 15, 12));
}

afterEach(() => vi.useRealTimers());

function nativeForm(element: Element) {
  if (!(element instanceof HTMLFormElement)) throw new Error('Expected a native form');
  return element;
}

function nativeInput(element: Element) {
  if (!(element instanceof HTMLInputElement)) throw new Error('Expected a native input');
  return element;
}

test('DatePicker example preserves typed fields and submits historical dates in either input layout', async () => {
  fixedToday();
  const view = await render(Example);
  const form = view.getByRole('form', { name: 'カレンダーなしの日付入力' });
  const group = form.getByRole('group', { name: '対象日' });
  const year = group.getByRole('textbox', { name: '年', exact: true });
  const month = group.getByRole('textbox', { name: '月', exact: true });
  const day = group.getByRole('textbox', { name: '日', exact: true });
  const submit = form.getByRole('button', { name: '対象日を確認' });
  const output = form.getByRole('status', { name: '送信した対象日' });
  const layout = form.getByRole('combobox', { name: '入力欄の形式' });
  expect(group.getByRole('button').query()).toBeNull();
  await expect.element(year).toHaveAccessibleDescription('年・月・日を直接入力してください。');
  await year.fill('2001');
  await userEvent.keyboard('{End}{ArrowRight}');
  await expect.element(month).toHaveFocus();
  await month.fill('2');
  await day.fill('29');
  await submit.click();
  await expect.element(year).toHaveAttribute('aria-invalid', 'true');
  await expect.element(year).toHaveAccessibleDescription(/実在する年月日/);
  await expect.element(output).toBeEmptyDOMElement();
  await year.fill('2000');
  await submit.click();
  await expect.element(output).toHaveTextContent('2000-02-29');
  await expect.element(year).not.toHaveAttribute('aria-invalid');
  await year.fill('1996');
  await layout.selectOptions('separated');
  expect(group.getByRole('button').query()).toBeNull();
  await year.click();
  await userEvent.keyboard('{End}{ArrowRight}');
  await expect.element(year).toHaveFocus();
  await expect.element(month).toHaveValue('2');
  await userEvent.tab();
  await expect.element(month).toHaveFocus();
  await submit.click();
  await expect.element(output).toHaveTextContent('1996-02-29');

  const visit = view.getByRole('form', { name: '来庁希望日の指定' });
  const visitYear = visit.getByRole('textbox', { name: '年', exact: true });
  const trigger = visit.getByRole('button', { name: /カレンダーから選択/ });
  await view.getByRole('checkbox', { name: '希望日を指定しない' }).click();
  await expect.element(visitYear).toBeDisabled();
  await expect.element(trigger).toBeDisabled();
  expect(new FormData(nativeForm(visit.element())).has('visit')).toBe(false);
});

test.each([
  ['2025-03', '2025-03', '01'],
  ['2020-03', '2024-06', '15'],
  ['2030-12', '2026-06', '01'],
])(
  'DatePicker opens a %s partial draft at %s without choosing or submitting a day',
  async (requested, month, first) => {
    fixedToday();
    const changes: (string | null)[] = [];
    const view = await render({
      setup: () => () =>
        h('form', { 'aria-label': 'Visit' }, [
          h(DatePicker, {
            label: 'Date',
            withCalendar: true,
            name: 'visit',
            required: true,
            'onUpdate:modelValue': (next) => changes.push(next),
          }),
        ]),
    });
    const form = nativeForm(view.getByRole('form').element());
    const year = view.getByRole('textbox', { name: '年', exact: true });
    const fieldMonth = view.getByRole('textbox', { name: '月', exact: true });
    const day = view.getByRole('textbox', { name: '日', exact: true });
    const trigger = view.getByRole('button', { name: 'Dateをカレンダーから選択' });
    await year.fill(requested.slice(0, 4));
    await fieldMonth.fill(requested.slice(5));
    await trigger.click();
    const dialog = view.getByRole('dialog', { name: 'Dateのカレンダー' });
    const grid = dialog.getByRole('grid', {
      name: `${month.slice(0, 4)}年${Number(month.slice(5))}月`,
    });
    await expect.element(dialog).toHaveAttribute('aria-modal', 'true');
    const focused = grid.getByRole('gridcell', {
      name: new RegExp(`${month.slice(0, 4)}年${Number(month.slice(5))}月${Number(first)}日`),
    });
    await expect.element(focused).toHaveFocus();
    expect(grid.getByRole('gridcell', { selected: true }).all()).toHaveLength(0);
    expect(changes).toEqual([]);
    expect(new FormData(form).get('visit')).toBe('');
    await userEvent.keyboard('{Escape}');
    await expect.element(trigger).toHaveFocus();
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect.element(day).toHaveValue('');
    await expect.element(year).toHaveValue(requested.slice(0, 4));
    await expect.element(fieldMonth).toHaveValue(requested.slice(5));

    await userEvent.keyboard('{Enter}');
    await expect.element(focused).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}{Enter}');
    const chosen = String(Number(first) + 1).padStart(2, '0');
    await expect.element(trigger).toHaveFocus();
    await expect.element(dialog).not.toBeInTheDocument();
    await expect.element(day).toHaveValue(chosen);
    expect(new FormData(form).get('visit')).toBe(`${month}-${chosen}`);
    expect(changes).toEqual([`${month}-${chosen}`]);
  },
);

test('DatePicker popup uses inclusive lower and exclusive upper anniversaries, with an inclusive explicit max', async () => {
  fixedToday();
  const max = shallowRef<string>();
  const changes: (string | null)[] = [];
  const view = await render({
    setup: () => () =>
      h('form', { 'aria-label': 'Visit' }, [
        h(DatePicker, {
          label: 'Date',
          name: 'visit',
          withCalendar: true,
          defaultValue: '2025-06-15',
          ...(max.value && { max: max.value }),
          'onUpdate:modelValue': (next) => changes.push(next),
        }),
      ]),
  });
  const form = nativeForm(view.getByRole('form').element());
  const trigger = view.getByRole('button', { name: 'Dateをカレンダーから選択' });
  const dialog = view.getByRole('dialog');
  const year = dialog.getByRole('combobox', { name: '表示する年' });
  await trigger.click();
  await expect.element(year).toHaveValue('2025');
  expect(
    year
      .getByRole('option')
      .all()
      .map((option) => option.element().textContent),
  ).toEqual(['2024年(令和6年)', '2025年(令和7年)', '2026年(令和8年)']);
  await year.selectOptions('2024');
  for (const [date, enabled] of [
    [14, false],
    [15, true],
    [16, true],
  ] as const) {
    const cell = dialog.getByRole('gridcell', { name: new RegExp(`2024年6月${date}日`) });
    if (enabled) await expect.element(cell).not.toHaveAttribute('aria-disabled');
    else await expect.element(cell).toHaveAttribute('aria-disabled', 'true');
  }
  await dialog.getByRole('gridcell', { name: /2024年6月14日/ }).click({ force: true });
  await expect.element(dialog).toBeVisible();
  expect(new FormData(form).get('visit')).toBe('2025-06-15');
  expect(changes).toEqual([]);
  await dialog.getByRole('gridcell', { name: /2024年6月15日/ }).click();
  await expect.element(dialog).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
  expect(new FormData(form).get('visit')).toBe('2024-06-15');
  expect(changes).toEqual(['2024-06-15']);
  await trigger.click();
  await expect.element(year).toHaveValue('2024');
  await year.selectOptions('2026');
  await expect.element(year).toHaveValue('2026');
  for (const [date, enabled] of [
    [14, true],
    [15, false],
    [16, false],
  ] as const) {
    const cell = dialog.getByRole('gridcell', { name: new RegExp(`2026年6月${date}日`) });
    if (enabled) await expect.element(cell).not.toHaveAttribute('aria-disabled');
    else await expect.element(cell).toHaveAttribute('aria-disabled', 'true');
  }
  const maximum = dialog.getByRole('gridcell', { name: /2026年6月15日/ });
  await maximum.click({ force: true });
  await expect.element(dialog).toBeVisible();
  expect(new FormData(form).get('visit')).toBe('2024-06-15');
  expect(changes).toEqual(['2024-06-15']);

  max.value = '2026-06-15';
  await expect.element(maximum).not.toHaveAttribute('aria-disabled');
  await maximum.click();
  await expect.element(dialog).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
  expect(new FormData(form).get('visit')).toBe('2026-06-15');
  await trigger.click();
  await expect.element(maximum).toHaveAttribute('aria-selected', 'true');
  await dialog.getByRole('button', { name: '今日' }).click();
  await expect.element(view.getByRole('textbox', { name: '年', exact: true })).toHaveValue('2025');
  await trigger.click();
  await dialog.getByRole('button', { name: '削除' }).click();
  await expect.element(trigger).toHaveFocus();
  await expect.element(view.getByRole('textbox', { name: '日', exact: true })).toHaveValue('');
});

test('DatePicker does not restore a parent-cleared date when input bounds are relaxed', async () => {
  const selected = shallowRef<string | null>('2025-02-15');
  const min = shallowRef<string>();
  const changes: (string | null)[] = [];
  const view = await render({
    setup: () => () =>
      h('form', { 'aria-label': 'Visit' }, [
        h(DatePicker, {
          label: 'Date',
          name: 'visit',
          modelValue: selected.value,
          ...(min.value && { min: min.value }),
          'onUpdate:modelValue': (next) => changes.push(next),
        }),
      ]),
  });
  const form = nativeForm(view.getByRole('form').element());
  const fields = view.getByRole('textbox').all();
  expect(new FormData(form).get('visit')).toBe('2025-02-15');
  min.value = '2025-03-01';
  await nextTick();
  expect(new FormData(form).get('visit')).toBe('');
  selected.value = null;
  await nextTick();
  min.value = undefined;
  await nextTick();
  expect(new FormData(form).get('visit')).toBe('');
  expect(changes).toEqual([]);
  for (const field of fields) await expect.element(field).toHaveValue('');
});

test('DatePicker keeps a partial draft for a local model echo, not a later parent clear', async () => {
  const selected = shallowRef<string | null>('2025-02-15');
  let echo = true;
  const changes: (string | null)[] = [];
  const view = await render({
    setup: () => () =>
      h(DatePicker, {
        label: 'Date',
        modelValue: selected.value,
        'onUpdate:modelValue': (next) => {
          if (echo) selected.value = next;
          changes.push(next);
        },
      }),
  });
  const year = view.getByRole('textbox', { name: '年', exact: true });
  const month = view.getByRole('textbox', { name: '月', exact: true });
  const day = view.getByRole('textbox', { name: '日', exact: true });
  await day.fill('');
  expect(selected.value).toBeNull();
  await expect.element(year).toHaveValue('2025');
  await expect.element(month).toHaveValue('02');
  await day.fill('15');
  expect(selected.value).toBe('2025-02-15');
  echo = false;
  await day.fill('');
  expect(selected.value).toBe('2025-02-15');
  expect(changes).toEqual([null, '2025-02-15', null]);
  selected.value = null;
  await expect.element(year).toHaveValue('');
  await expect.element(month).toHaveValue('');
  await expect.element(day).toHaveValue('');
});

test('DatePicker respects canceled native reset, current bounds and read-only submission with v-model', async () => {
  const min = shallowRef<string>();
  const readOnly = shallowRef(false);
  const selected = shallowRef<string | null>('2025-02-15');
  const changes: (string | null)[] = [];
  const view = await render({
    setup: () => () =>
      h('form', { id: 'reset-date-form', 'aria-label': 'Visit' }, [
        h(DatePicker, {
          label: 'Date',
          name: 'visit',
          defaultValue: '2025-02-15',
          modelValue: selected.value,
          ...(min.value && { min: min.value }),
          readonly: readOnly.value,
          required: true,
          'onUpdate:modelValue': (next) => {
            selected.value = next;
            changes.push(next);
          },
        }),
        h('button', { type: 'reset' }, 'Reset'),
      ]),
  });
  const form = nativeForm(view.getByRole('form').element());
  const year = nativeInput(view.getByRole('textbox', { name: '年', exact: true }).element());
  const month = view.getByRole('textbox', { name: '月', exact: true });
  const reset = view.getByRole('button', { name: 'Reset' });
  await month.fill('3');
  expect(changes).toEqual(['2025-03-15']);
  form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  await reset.click();
  await expect.element(month).toHaveValue('3');
  expect(changes).toEqual(['2025-03-15']);
  await reset.click();
  await expect.element(month).toHaveValue('02');
  expect(changes).toEqual(['2025-03-15', '2025-02-15']);
  await month.fill('3');
  min.value = '2025-03-01';
  await reset.click();
  await expect.element(month).toHaveValue('02');
  expect(selected.value).toBe(null);
  expect(new FormData(form).get('visit')).toBe('');
  expect(form.checkValidity()).toBe(false);
  expect(year.validationMessage).toBe('2025-03-01以降の日付を入力してください。');
  selected.value = '2025-04-09';
  readOnly.value = true;
  await expect.element(month).toHaveValue('04');
  await expect.element(month).toHaveAttribute('readonly');
  expect(new FormData(form).get('visit')).toBe('2025-04-09');
  expect(form.checkValidity()).toBe(true);
});

test('DatePicker resets only for its current external form after it mounts or is replaced', async () => {
  const formVersion = shallowRef(0);
  const selected = shallowRef<string | null>('2025-02-15');
  const changes: (string | null)[] = [];
  const view = await render({
    setup: () => () =>
      h('div', [
        h(DatePicker, {
          label: 'Date',
          name: 'visit',
          form: 'external-visit',
          defaultValue: '2025-02-15',
          modelValue: selected.value,
          'onUpdate:modelValue': (next) => {
            selected.value = next;
            changes.push(next);
          },
        }),
        formVersion.value
          ? h('form', { key: formVersion.value, id: 'external-visit', 'aria-label': 'Visit' }, [
              h('button', { type: 'reset' }, 'Reset Visit'),
            ])
          : null,
        h('form', { 'aria-label': 'Other' }, [h('button', { type: 'reset' }, 'Reset Other')]),
      ]),
  });
  const visit = view.getByRole('form', { name: 'Visit' });
  const month = view.getByRole('textbox', { name: '月', exact: true });
  const year = nativeInput(view.getByRole('textbox', { name: '年', exact: true }).element());
  const reset = view.getByRole('button', { name: 'Reset Visit' });
  expect(year.form).toBeNull();

  formVersion.value = 1;
  const first = nativeForm(await visit.findElement());
  expect(year.form).toBe(first);
  await month.fill('3');
  expect(new FormData(first).get('visit')).toBe('2025-03-15');
  await reset.click();
  await expect.element(month).toHaveValue('02');
  expect(new FormData(first).get('visit')).toBe('2025-02-15');

  formVersion.value = 2;
  await nextTick();
  const replacement = nativeForm(visit.element());
  expect(replacement).not.toBe(first);
  expect(year.form).toBe(replacement);
  await month.fill('4');
  await view.getByRole('button', { name: 'Reset Other' }).click();
  await expect.element(month).toHaveValue('4');
  replacement.addEventListener('reset', (event) => event.preventDefault(), { once: true });
  await reset.click();
  await expect.element(month).toHaveValue('4');
  expect(new FormData(replacement).get('visit')).toBe('2025-04-15');
  expect(changes).toEqual(['2025-03-15', '2025-02-15', '2025-04-15']);
  await reset.click();
  await expect.element(month).toHaveValue('02');
  expect(new FormData(replacement).get('visit')).toBe('2025-02-15');
  expect(changes).toEqual(['2025-03-15', '2025-02-15', '2025-04-15', '2025-02-15']);
});

test('DatePicker accepts readonly in a template and keeps the form value without enabling the trigger', async () => {
  const view = await render(DatePickerReadonly);
  const form = nativeForm(view.getByRole('form').element());
  const fields = view.getByRole('textbox').all();
  expect(fields).toHaveLength(3);
  for (const field of fields) expect(nativeInput(field.element()).readOnly).toBe(true);
  const trigger = view.getByRole('button', { name: /カレンダーから選択/ }).element();
  expect(trigger).toBeInstanceOf(HTMLButtonElement);
  expect(trigger.matches(':disabled')).toBe(true);
  expect(new FormData(form).get('visit')).toBe('2025-02-15');
});

test('Calendar crosses a month by keyboard and uses Today and Clear without moving focus', async () => {
  fixedToday();
  const view = await render(Example);
  const calendar = view.getByRole('group', { name: '予約日の選択' });
  const output = view.getByRole('status', { name: '選択中の日付' });
  const clear = calendar.getByRole('button', { name: '削除' });
  const today = calendar.getByRole('button', { name: '今日' });
  await calendar.getByRole('button', { name: '前の月' }).click();
  const last = calendar.getByRole('gridcell', { name: /2025年5月31日/ });
  await last.click();
  await expect.element(output).toHaveTextContent('2025-05-31');
  await userEvent.keyboard('{ArrowRight}');
  await expect.element(calendar.getByRole('gridcell', { name: /2025年6月1日/ })).toHaveFocus();
  await userEvent.keyboard('{ArrowLeft}');
  await expect.element(last).toHaveFocus();
  await userEvent.tab();
  await expect.element(clear).toHaveFocus();
  await userEvent.tab();
  await expect.element(today).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect.element(output).toHaveTextContent('2025-06-15');
  await expect.element(today).toHaveFocus();
  await userEvent.tab({ shift: true });
  await userEvent.keyboard(' ');
  await expect.element(output).toHaveTextContent('未選択');
  await expect.element(clear).toHaveFocus();
  expect(calendar.getByRole('gridcell', { selected: true }).all()).toHaveLength(0);
});

test('Calendar retains an uncontrolled default when disabled and blocks out-of-range Today', async () => {
  fixedToday();
  const updates: (string | null)[] = [];
  const view = await render(Calendar, {
    props: {
      label: 'Local calendar',
      defaultValue: '2025-05-31',
      min: '2025-05-01',
      max: '2025-06-14',
      disabled: true,
      'onUpdate:modelValue': (next) => updates.push(next),
    },
  });
  const cell = view.getByRole('gridcell', { name: /2025年5月31日/ });
  const clear = view.getByRole('button', { name: '削除' });
  const today = view.getByRole('button', { name: '今日' });
  await expect.element(cell).toHaveAttribute('aria-selected', 'true');
  await expect.element(today).toBeDisabled();
  await expect.element(clear).toBeDisabled();
  await view.rerender({ disabled: false });
  await expect.element(today).toBeDisabled();
  await clear.click();
  expect(updates).toEqual([null]);
  await expect.element(cell).toHaveAttribute('aria-selected', 'false');
});

test('DatePicker traps modal focus with Today unavailable and closes when made read-only', async () => {
  fixedToday();
  const view = await render<typeof DatePicker>(DatePicker, {
    props: {
      label: 'Date',
      withCalendar: true,
      defaultValue: '2025-05-15',
      max: '2025-05-31',
    },
  });
  const trigger = view.getByRole('button', { name: /カレンダーから選択/ });
  const dialog = view.getByRole('dialog');
  const first = dialog.getByRole('combobox', { name: '表示する年' });
  const last = dialog.getByRole('button', { name: '削除' });
  await trigger.click();
  await expect.element(dialog.getByRole('gridcell', { selected: true })).toHaveFocus();
  await expect.element(dialog.getByRole('button', { name: '今日' })).toBeDisabled();
  await userEvent.tab();
  await expect.element(last).toHaveFocus();
  await userEvent.tab();
  await expect.element(first).toHaveFocus();
  await userEvent.tab({ shift: true });
  await expect.element(last).toHaveFocus();
  await view.rerender({ readonly: true });
  await expect.element(dialog).not.toBeInTheDocument();
  await expect.element(trigger).toBeDisabled();
  await expect.element(view.getByRole('textbox', { name: '月', exact: true })).toHaveValue('05');
});
