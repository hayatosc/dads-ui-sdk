import { addDays, addYears, isISODate } from '@ui-sdk/core/date';

export type DateFields = { year: string; month: string; day: string };

export function fromDate(date: string | null) {
  return {
    year: date?.slice(0, 4) ?? '',
    month: date?.slice(5, 7) ?? '',
    day: date?.slice(8) ?? '',
  };
}

export function dateFieldsMonth({ year, month }: DateFields) {
  const candidate = `${year}-${month.padStart(2, '0')}`;
  return isISODate(`${candidate}-01`) ? candidate : undefined;
}

export function validateDate(
  { year, month, day }: DateFields,
  required: boolean,
  min?: string,
  max?: string,
) {
  const iso = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  if (!year && !month && !day)
    return { value: null, problem: required ? '日付を入力してください。' : '' };
  if (!isISODate(iso)) return { value: null, problem: '実在する年月日を入力してください。' };
  if (min && iso < min) return { value: null, problem: `${min}以降の日付を入力してください。` };
  if (max && iso > max) return { value: null, problem: `${max}以前の日付を入力してください。` };
  return { value: iso, problem: '' };
}

export function calendarBounds(today: string | null, min?: string, max?: string) {
  if (!today) return { ...(min && { min }), ...(max && { max }) };
  // DADS rolls Feb 29 to Mar 1 in common years; its implicit upper anniversary is exclusive.
  const first = `${today.slice(0, 7)}-01`;
  const offset = Number(today.slice(8)) - 1;
  return {
    min: min ?? addDays(addYears(first, -1), offset),
    max: max ?? addDays(addYears(first, 1), offset - 1),
  };
}
