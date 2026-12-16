import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  adjacentDateField,
  dateFieldMaxLength,
  calendarBounds,
  calendarDateInBounds,
  calendarDayNumber,
  calendarHeadingMonth,
  calendarHeadingYear,
  calendarLabels,
  dateFieldsMonth,
  datePickerAvailability,
  datePickerCalendarLabels,
  calendarMonthInBounds,
  calendarYearLabel,
  validateDate,
  visibleDateError,
} from '../../packages/core/src/date-picker.model';

await test('calendar availability requires an enabled calendar and an editable field', () => {
  const editable = {
    withCalendar: true,
    disabled: undefined,
    readOnly: undefined,
    ariaDisabled: undefined,
  };
  assert.deepEqual(datePickerAvailability(editable), {
    inert: false,
    editable: true,
    calendarAvailable: true,
  });
  assert.deepEqual(datePickerAvailability({ ...editable, withCalendar: false }), {
    inert: false,
    editable: true,
    calendarAvailable: false,
  });
  for (const overrides of [
    { disabled: true },
    { readOnly: true },
    { ariaDisabled: true },
    { ariaDisabled: 'true' },
  ] as const) {
    const result = datePickerAvailability({ ...editable, ...overrides });
    assert.equal(result.calendarAvailable, false);
    assert.equal(result.editable, false);
  }
  assert.equal(
    datePickerAvailability({ ...editable, ariaDisabled: 'false' }).calendarAvailable,
    true,
  );
});

await test('only a visited, editable date field exposes its validation error', () => {
  const problem = '実在する年月日を入力してください。';
  assert.equal(visibleDateError(problem, true, undefined, undefined, false), problem);
  assert.equal(visibleDateError(problem, false, false, false, false), '');
  assert.equal(visibleDateError(problem, true, true, false, false), '');
  assert.equal(visibleDateError(problem, true, false, true, false), '');
  assert.equal(visibleDateError(problem, true, false, false, true), '');
  assert.equal(visibleDateError('', true, false, false, false), '');
});

await test('date segments preserve native editing except at an unmodified caret boundary', () => {
  const acceptsInputElement: HTMLInputElement extends Parameters<typeof adjacentDateField>[3]
    ? true
    : false = false;
  assert.equal(acceptsInputElement, false);
  const left = { key: 'ArrowLeft', altKey: false, ctrlKey: false, metaKey: false, shiftKey: false };
  const right = { ...left, key: 'ArrowRight' };
  const start = { selectionStart: 0, selectionEnd: 0, valueLength: 2 };
  const end = { ...start, selectionStart: 2, selectionEnd: 2 };
  assert.deepEqual(dateFieldMaxLength, { year: 4, month: 2, day: 2 });
  assert.equal(adjacentDateField(1, false, left, start), 'year');
  assert.equal(adjacentDateField(1, false, right, end), 'day');
  assert.equal(adjacentDateField(0, false, left, start), undefined);
  assert.equal(adjacentDateField(2, false, right, end), undefined);
  assert.equal(adjacentDateField(1, true, left, start), undefined);
  assert.equal(adjacentDateField(1, false, left, end), undefined);
  assert.equal(adjacentDateField(1, false, left, { ...start, selectionEnd: 1 }), undefined);
  for (const modifier of ['altKey', 'ctrlKey', 'metaKey', 'shiftKey'] as const)
    assert.equal(adjacentDateField(1, false, { ...left, [modifier]: true }, start), undefined);
});

await test('calendar limits constrain navigation without replacing the committed value', () => {
  const bounds = { min: '2025-02-03', max: '2025-04-12' };
  assert.equal(calendarMonthInBounds('2025-01', bounds), '2025-02');
  assert.equal(calendarMonthInBounds('2025-03', bounds), '2025-03');
  assert.equal(calendarMonthInBounds('2025-05', bounds), '2025-04');
  assert.equal(calendarDateInBounds(null, bounds), null);
  assert.equal(calendarDateInBounds('2025-02-02', bounds), null);
  assert.equal(calendarDateInBounds('2025-02-03', bounds), bounds.min);
  assert.equal(calendarDateInBounds('2025-04-12', bounds), bounds.max);
  assert.equal(calendarDateInBounds('2025-04-13', bounds), null);
});

await test('implicit anniversary bounds constrain the calendar but not text entry', () => {
  const bounds = calendarBounds('2024-02-29');
  assert.deepEqual(bounds, { min: '2023-03-01', max: '2025-02-28' });
  const { value } = validateDate({ year: '2025', month: '3', day: '1' }, false);
  assert.equal(value, '2025-03-01');
  assert.equal(calendarDateInBounds(value, bounds), null);
});

await test('calendar headings preserve the year and omit leading zeros from months and days', () => {
  assert.equal(calendarHeadingYear('2026-02'), '2026年');
  assert.equal(calendarHeadingMonth('2026-02'), '2月');
  assert.equal(calendarDayNumber('2026-02-03'), 3);
  assert.equal(calendarDayNumber('2026-02-18'), 18);
});

await test('calendar controls and the field-specific popup retain their visible and accessible labels', () => {
  assert.deepEqual(calendarLabels, {
    previous: '前の月',
    next: '次の月',
    year: '表示する年',
    clear: '削除',
    today: '今日',
  });
  assert.deepEqual(datePickerCalendarLabels('来庁日'), {
    trigger: '来庁日をカレンダーから選択',
    dialog: '来庁日のカレンダー',
  });
});

await test('calendar year labels include the Japanese era on January 1', () => {
  assert.equal(calendarYearLabel(2019), '2019年(平成31年)');
  assert.equal(calendarYearLabel(2020), '2020年(令和2年)');
});

await test('full-width digits from a Japanese IME are read as the same date', () => {
  assert.deepEqual(validateDate({ year: '２０２６', month: '１', day: '９' }, true), {
    value: '2026-01-09',
    problem: '',
  });
  assert.equal(dateFieldsMonth({ year: '２０２６', month: '１２', day: '' }), '2026-12');
});
