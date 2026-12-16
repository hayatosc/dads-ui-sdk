import { addDays, addYears, clampDate, formatDate, isISODate } from '@ui-sdk/core/date';
import { isAriaDisabled } from './aria-disabled';

export const dateFieldOrder = ['year', 'month', 'day'] as const;
export const dateFieldLabels = { year: '年', month: '月', day: '日' } as const;
export type DateFields = Record<(typeof dateFieldOrder)[number], string>;
export const dateFieldMaxLength = { year: 4, month: 2, day: 2 } as const satisfies Record<
  keyof DateFields,
  number
>;

export function adjacentDateField(
  index: number,
  separated: boolean,
  key: { key: string; shiftKey: boolean; ctrlKey: boolean; altKey: boolean; metaKey: boolean },
  caret: { selectionStart: number | null; selectionEnd: number | null; valueLength: number },
): keyof DateFields | undefined {
  const { selectionStart, selectionEnd, valueLength } = caret;
  if (
    separated ||
    key.shiftKey ||
    key.ctrlKey ||
    key.altKey ||
    key.metaKey ||
    selectionStart !== selectionEnd
  )
    return undefined;
  if (key.key === 'ArrowLeft' && selectionStart === 0) return dateFieldOrder[index - 1];
  if (key.key === 'ArrowRight' && selectionEnd === valueLength) return dateFieldOrder[index + 1];
  return undefined;
}

export function fromDate(date: string | null) {
  return {
    year: date?.slice(0, 4) ?? '',
    month: date?.slice(5, 7) ?? '',
    day: date?.slice(8) ?? '',
  };
}

// Japanese IMEs commonly type full-width digits; NFKC maps them to ASCII.
function asciiFields(fields: DateFields): DateFields {
  return {
    year: fields.year.normalize('NFKC'),
    month: fields.month.normalize('NFKC'),
    day: fields.day.normalize('NFKC'),
  };
}

export function dateFieldsMonth(fields: DateFields) {
  const { year, month } = asciiFields(fields);
  const candidate = `${year}-${month.padStart(2, '0')}`;
  return isISODate(`${candidate}-01`) ? candidate : undefined;
}

export function validateDate(fields: DateFields, required: boolean, min?: string, max?: string) {
  const { year, month, day } = asciiFields(fields);
  const iso = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  if (!year && !month && !day)
    return { value: null, problem: required ? '日付を入力してください。' : '' };
  if (!isISODate(iso)) return { value: null, problem: '実在する年月日を入力してください。' };
  if (min && iso < min) return { value: null, problem: `${min}以降の日付を入力してください。` };
  if (max && iso > max) return { value: null, problem: `${max}以前の日付を入力してください。` };
  return { value: iso, problem: '' };
}

function canEditDate(disabled: boolean | undefined, readOnly: boolean | undefined, inert: boolean) {
  return !disabled && !readOnly && !inert;
}

export function datePickerAvailability({
  withCalendar,
  disabled,
  readOnly,
  ariaDisabled,
}: {
  withCalendar: boolean | undefined;
  disabled: boolean | undefined;
  readOnly: boolean | undefined;
  ariaDisabled: boolean | 'true' | 'false' | undefined;
}) {
  const inert = isAriaDisabled(ariaDisabled);
  const editable = canEditDate(disabled, readOnly, inert);
  return { inert, editable, calendarAvailable: Boolean(withCalendar) && editable };
}

export function visibleDateError(
  problem: string,
  visited: boolean,
  disabled: boolean | undefined,
  readOnly: boolean | undefined,
  ariaDisabled: boolean,
) {
  return visited && canEditDate(disabled, readOnly, ariaDisabled) ? problem : '';
}

type DateBounds = { min?: string; max?: string };

export const calendarLabels = {
  previous: '前の月',
  next: '次の月',
  year: '表示する年',
  clear: '削除',
  today: '今日',
} as const;

export function datePickerCalendarLabels(label: string) {
  return { trigger: `${label}をカレンダーから選択`, dialog: `${label}のカレンダー` };
}

export function calendarHeadingYear(month: string) {
  return `${month.slice(0, 4)}年`;
}

export function calendarHeadingMonth(month: string) {
  return `${Number(month.slice(5, 7))}月`;
}

export function calendarDayNumber(date: string) {
  return Number(date.slice(8));
}

export function calendarYearLabel(year: number) {
  const era = formatDate(`${String(year).padStart(4, '0')}-01-01`, 'ja-JP-u-ca-japanese', {
    year: 'numeric',
    era: 'long',
  });
  return `${year}年(${era})`;
}

export function calendarMonthInBounds(month: string, { min, max }: DateBounds) {
  return clampDate(`${month}-01`, min, max).slice(0, 7);
}

export function calendarDateInBounds(date: string | null, { min, max }: DateBounds) {
  return date && date === clampDate(date, min, max) ? date : null;
}

export function calendarBounds(today: string | null, min?: string, max?: string): DateBounds {
  if (!today) return { ...(min && { min }), ...(max && { max }) };
  // DADS rolls Feb 29 to Mar 1 in common years; its implicit upper anniversary is exclusive.
  const first = `${today.slice(0, 7)}-01`;
  const offset = Number(today.slice(8)) - 1;
  return {
    min: min ?? addDays(addYears(first, -1), offset),
    max: max ?? addDays(addYears(first, 1), offset - 1),
  };
}
