import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  calendarBounds,
  calendarDateInBounds,
  calendarMonthInBounds,
  calendarYearLabel,
  validateDate,
} from '../../packages/core/src/date-picker.model';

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

await test('calendar year labels include the Japanese era on January 1', () => {
  assert.equal(calendarYearLabel(2019), '2019年(平成31年)');
  assert.equal(calendarYearLabel(2020), '2020年(令和2年)');
});
