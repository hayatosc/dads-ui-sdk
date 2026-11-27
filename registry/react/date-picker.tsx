'use client';

import { cn } from 'cn';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { addDays, addYears, clampDate, formatDate, isISODate, todayDate } from '@ui-sdk/core/date';
import { Calendar as CalendarRoot, createCalendarController } from '@ui-sdk/react/calendar';
import {
  CalendarDay, CalendarGrid, CalendarHeading, CalendarNext, CalendarPrevious, CalendarWeekdays, CalendarWeeks,
  CalendarYearSelect, DatePicker as DatePickerRoot, DatePickerPreset,
} from '@ui-sdk/react/date-picker';
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@ui-sdk/react/popover';
import { Button } from './button';
import { FieldChevron } from './field-parts';
import { selectStyles } from './select';
import './dads-theme.css';

const styles = {
  root: [
    'dads-date-picker',
    'block text-dads-gray-800 font-normal text-base leading-[1.7]',
    'font-dads tracking-[0.02em] min-w-0 p-0 border-0',
    '[&_legend]:font-bold',
    '[&>p]:my-2',
  ].join(' '),
  controls: 'dads-date-picker__controls relative flex items-end gap-x-4 flex-wrap gap-4',
  inputs: [
    'dads-date-picker__inputs',
    'inline-flex box-border rounded-lg border',
    'border-solid border-dads-gray-600 bg-dads-white py-0.5',
    'pl-0.5 pr-0',
    String.raw`[.dads-date-picker\_\_controls[data-size=sm]_&]:h-10`,
    String.raw`[.dads-date-picker\_\_controls[data-size=md]_&]:h-12`,
    String.raw`[.dads-date-picker\_\_controls[data-size=lg]_&]:h-14`,
    'focus-within:border-dads-black',
    'hover:border-dads-gray-900',
    'data-error:border-dads-error-1',
    'data-error:focus-within:border-dads-red-1000',
    'data-disabled:bg-dads-gray-50',
    'data-disabled:border-dads-gray-300',
    'data-disabled:text-dads-gray-420',
    'data-readonly:border-dashed data-readonly:border-dads-gray-600',
    'forced-colors:focus-within:border-[Highlight]',
    'forced-colors:hover:border-[Highlight]',
    'forced-colors:data-disabled:bg-[ButtonFace] forced-colors:data-disabled:border-[GrayText]',
    'forced-colors:data-disabled:text-[GrayText]',
    'forced-colors:data-readonly:border-current',
    String.raw`before:self-center before:content-['\200B']`,
  ].join(' '),
  year: 'dads-date-picker__year relative z-0 inline-flex flex-row-reverse bg-inherit',
  month: [
    'dads-date-picker__month relative z-0 inline-flex flex-row-reverse bg-inherit',
    '[&:not(:first-child)]:-ml-1',
    'last:pr-4',
  ].join(' '),
  day: [
    'dads-date-picker__day relative z-0 inline-flex flex-row-reverse bg-inherit',
    '[&:not(:first-child)]:-ml-1',
    'last:pr-4',
  ].join(' '),
  label: 'dads-date-picker__label relative z-1 self-center bg-inherit p-1 leading-none',
  input: [
    'dads-date-picker__input',
    '-mr-1 box-border w-16 rounded-lg border border-solid border-transparent',
    'bg-transparent pr-3 text-inherit text-right [font-family:inherit] [font-size:inherit]',
    '[font-weight:inherit] leading-[inherit] [font-style:inherit] tracking-[inherit]',
    'focus:[outline:0.25rem_solid_var(--color-neutral-black)] focus:outline-offset-2 focus:border',
    'focus:border-solid focus:border-dads-gray-600',
    'focus:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    String.raw`[.dads-date-picker\_\_month_&]:w-11`,
    String.raw`[.dads-date-picker\_\_day_&]:w-11`,
  ].join(' '),
  separatedInputs: [
    'dads-date-picker__separated-inputs',
    'inline-flex gap-x-4 box-content pt-3',
    String.raw`[.dads-date-picker\_\_controls[data-size=sm]_&]:h-10`,
    String.raw`[.dads-date-picker\_\_controls[data-size=md]_&]:h-12`,
    String.raw`[.dads-date-picker\_\_controls[data-size=lg]_&]:h-14`,
  ].join(' '),
  separatedYear: 'dads-date-picker__separated-year relative',
  separatedMonth: 'dads-date-picker__separated-month relative',
  separatedDay: 'dads-date-picker__separated-day relative',
  separatedLabel: [
    'dads-date-picker__separated-label',
    'absolute -top-3 right-0 left-0 my-0 mx-auto box-border w-6 bg-dads-white p-1',
    'leading-none',
    '[&:has(+:disabled)]:text-dads-gray-420',
    'forced-colors:[&:has(+:disabled)]:text-[GrayText]',
  ].join(' '),
  separatedInput: [
    'dads-date-picker__separated-input',
    'box-border w-18 h-full rounded-lg border border-solid',
    'border-dads-gray-600 bg-dads-white text-inherit text-center',
    '[font-family:inherit] [font-size:inherit] [font-weight:inherit] leading-[inherit] [font-style:inherit]',
    'tracking-[inherit]',
    '[&:read-only:not(:disabled)]:border-dashed',
    'aria-invalid:border-dads-error-1',
    '[@media(hover:hover)]:[&:not(:read-only):hover]:border-dads-gray-900',
    'aria-invalid:hover:border-dads-red-1000',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    'disabled:border-dads-gray-600 disabled:bg-dads-gray-50',
    'disabled:text-dads-gray-420',
    String.raw`[.dads-date-picker\_\_separated-month_&]:w-14`,
    String.raw`[.dads-date-picker\_\_separated-day_&]:w-14`,
    'forced-colors:disabled:border-[GrayText] forced-colors:disabled:text-[GrayText]',
  ].join(' '),
  calendarButton: [
    'dads-date-picker__calendar-button',
    'flex items-center justify-center gap-x-1 rounded-md border border-solid',
    'border-current bg-dads-white pr-3 pl-3 text-dads-key-900',
    String.raw`[.dads-date-picker\_\_controls[data-size=sm]_&]:h-10`,
    String.raw`[.dads-date-picker\_\_controls[data-size=md]_&]:h-12`,
    String.raw`[.dads-date-picker\_\_controls[data-size=lg]_&]:h-14`,
    '[@media(hover:hover)]:[&:enabled:hover]:[border-width:0.1875rem]',
    '[@media(hover:hover)]:[&:enabled:hover]:bg-dads-key-200',
    '[@media(hover:hover)]:[&:enabled:hover]:pr-2.5 [@media(hover:hover)]:[&:enabled:hover]:pl-2.5',
    '[&:enabled:active]:bg-dads-key-300',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:rounded-sm focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    'disabled:cursor-default disabled:bg-dads-white',
    'disabled:text-dads-gray-300 disabled:no-underline',
    'forced-colors:disabled:border-[GrayText] forced-colors:disabled:text-[GrayText]',
  ].join(' '),
  calendarIcon: 'dads-date-picker__calendar-icon size-6',
  calendarChevron: [
    'dads-date-picker__calendar-chevron',
    'size-4',
    String.raw`[.dads-date-picker\_\_calendar-button[aria-expanded=true]_&]:[rotate:180deg]`,
  ].join(' '),
  errorText: 'dads-date-picker__error-text mt-2 mb-0 mx-0 text-dads-error-1 leading-[1.7]',
  calendar: [
    'dads-calendar',
    'flex flex-col items-center box-border w-max max-w-full font-dads text-base',
    'font-normal leading-none tracking-[.02em] text-dads-gray-800',
  ].join(' '),
  popover: [
    'dads-date-picker__popover',
    'z-10 max-w-[calc(100vw_-_1rem)] overflow-auto max-h-[var(--available-height,90dvh)]',
    'bg-dads-white border border-solid border-dads-gray-420',
    'rounded-lg [box-shadow:var(--elevation-1)]',
  ].join(' '),
  calendarControls: [
    'dads-calendar__controls',
    'flex items-center justify-center gap-2 p-4 flex-wrap max-w-full',
    '[&_h2]:self-center [&_h2]:m-0 [&_h2]:text-center [&_h2]:w-14 [&_h2]:[font-family:inherit]',
    '[&_h2]:[font-size:inherit] [&_h2]:[font-weight:inherit] [&_h2]:leading-[inherit] [&_h2]:[font-style:inherit]',
  ].join(' '),
  calendarFooter: 'dads-calendar__footer flex items-center justify-between gap-2 p-4 w-full gap-x-4',
  calendarNavigation: 'dads-calendar__navigation flex items-stretch min-h-10',
  calendarNavButton: [
    'dads-calendar__nav-button',
    '[&.dads-button[data-size=sm]]:min-w-0 [&.dads-button[data-size=sm]]:w-11',
    '[&.dads-button[data-size=sm]]:p-0',
    '[@media(hover:hover)]:[&.dads-button[data-size=sm]:hover]:[border-width:3px]',
  ].join(' '),
  calendarGrid: [
    'dads-calendar__grid',
    'table-fixed w-84 max-w-[calc(100%_-_1.5rem)] mt-0 mb-2 mx-auto border-collapse text-center',
    '[&_:is(td,th)]:h-12 [&_:is(td,th)]:p-0 [&_:is(td,th)]:[vertical-align:middle]',
    '[&_th]:text-dads-gray-700',
    '[&_td_span]:grid [&_td_span]:place-items-center [&_td_span]:w-[min(2.5rem,100%)] [&_td_span]:aspect-square',
    '[&_td_span]:m-auto [&_td_span]:rounded-full',
    '[&_[role=gridcell]:focus-visible]:[outline:none] [&_[role=gridcell]:focus-visible]:shadow-none',
    '[&_[role=gridcell]:focus-visible_span]:[outline:.25rem_solid_var(--color-neutral-black)]',
    '[&_[role=gridcell]:focus-visible_span]:outline-offset-2',
    '[&_[role=gridcell]:focus-visible_span]:[box-shadow:0_0_0_.125rem_var(--color-primitive-yellow-300)]',
    '[&_[role=gridcell]:focus-visible:not([aria-selected=true])_span]:bg-dads-yellow-300',
    '[&_[role=gridcell]:not([aria-disabled=true],[aria-selected=true]):active_span]:bg-dads-gray-100',
    '[&_[aria-selected=true]_span]:border [&_[aria-selected=true]_span]:border-solid',
    '[&_[aria-selected=true]_span]:border-transparent [&_[aria-selected=true]_span]:bg-dads-key-900',
    '[&_[aria-selected=true]_span]:text-dads-white',
    '[&_[aria-disabled=true]]:text-dads-gray-420',
    '[.dads-calendar:not([data-disabled])_&_[aria-disabled=true]_span]:invisible',
    '[@media(hover:hover)]:[&_[role=gridcell]:not([aria-disabled=true],[aria-selected=true]):hover_span]:border',
    '[@media(hover:hover)]:[&_[role=gridcell]:not([aria-disabled=true],[aria-selected=true]):hover_span]:border-solid',
    '[@media(hover:hover)]:[&_[role=gridcell]:not([aria-disabled=true],[aria-selected=true]):hover_span]:border-dads-black',
    '[@media(hover:hover)]:[&_[role=gridcell]:not([aria-disabled=true],[aria-selected=true]):hover_span]:bg-dads-gray-50',
    '[@media(hover:hover)]:[&_[role=gridcell]:not([aria-disabled=true],[aria-selected=true]):hover_span]:underline',
    'forced-colors:[&_[aria-selected=true]_span]:border-[Highlight]',
  ].join(' '),
};

type DateFields = { year: string; month: string; day: string };
const fields = { year: '年', month: '月', day: '日' };
const consolidatedFields = {
  inputs: styles.inputs,
  year: styles.year,
  month: styles.month,
  day: styles.day,
  label: styles.label,
  input: styles.input,
};
const separatedFields = {
  inputs: styles.separatedInputs,
  year: styles.separatedYear,
  month: styles.separatedMonth,
  day: styles.separatedDay,
  label: styles.separatedLabel,
  input: styles.separatedInput,
};
const order = ['year', 'month', 'day'] as const;
function fromDate(date: string | null) {
  return { year: date?.slice(0, 4) ?? '', month: date?.slice(5, 7) ?? '', day: date?.slice(8) ?? '' };
}
function validateDate({ year, month, day }: DateFields, required: boolean, min?: string, max?: string) {
  const iso = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  if (!year && !month && !day) return { value: null, problem: required ? '日付を入力してください。' : '' };
  if (!isISODate(iso)) return { value: null, problem: '実在する年月日を入力してください。' };
  if (min && iso < min) return { value: null, problem: `${min}以降の日付を入力してください。` };
  if (max && iso > max) return { value: null, problem: `${max}以前の日付を入力してください。` };
  return { value: iso, problem: '' };
}

function calendarBounds(today: string | null, min?: string, max?: string) {
  if (!today) return { ...(min && { min }), ...(max && { max }) };
  // DADS rolls Feb 29 to Mar 1 in common years; its implicit upper anniversary is exclusive.
  const first = `${today.slice(0, 7)}-01`;
  const offset = Number(today.slice(8)) - 1;
  return { min: min ?? addDays(addYears(first, -1), offset), max: max ?? addDays(addYears(first, 1), offset - 1) };
}

function useLocalToday(enabled = true) {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let timer: number;
    function refresh() {
      const now = new Date();
      setToday(todayDate());
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      window.clearTimeout(timer);
      timer = window.setTimeout(refresh, midnight.getTime() - now.getTime());
    }
    refresh();
    window.addEventListener('focus', refresh);
    return () => { window.clearTimeout(timer); window.removeEventListener('focus', refresh); };
  }, [enabled]);
  return today;
}

function CalendarPanel({ children }: { children: ReactNode }) {
  const step = <Button variant="outline" size="sm" className={styles.calendarNavButton} />;
  return <>
    <div className={styles.calendarControls}>
      <span className={selectStyles.root}><span className={selectStyles.control}>
        <CalendarYearSelect className={selectStyles.select} data-size="sm" aria-label="表示する年">{state => state.options.map(option =>
          <option key={option.value} value={option.value} disabled={option.disabled}>{option.value}年({formatDate(`${String(option.value).padStart(4, '0')}-01-01`, 'ja-JP-u-ca-japanese', { year: 'numeric', era: 'long' })})</option>
        )}</CalendarYearSelect>
        <FieldChevron className={selectStyles.chevron} />
      </span></span>
      <div className={styles.calendarNavigation}>
        <CalendarPrevious render={step} aria-label="前の月"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="m5.27 8 5.33-5.33-.93-.94L3.4 8l6.27 6.27.93-.94L5.27 8Z" /></svg></CalendarPrevious>
        <CalendarHeading>{state => <><span className="sr-only">{state.month.slice(0, 4)}年</span>{Number(state.month.slice(5, 7))}月</>}</CalendarHeading>
        <CalendarNext render={step} aria-label="次の月"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="m6 1.73-.93.94L10.4 8l-5.33 5.33.93.94L12.27 8 6 1.73Z" /></svg></CalendarNext>
      </div>
    </div>
    <CalendarGrid className={styles.calendarGrid}><CalendarWeekdays /><CalendarWeeks>{cell =>
      <CalendarDay value={cell.date}><span>{Number(cell.date.slice(8))}</span></CalendarDay>
    }</CalendarWeeks></CalendarGrid>
    <div className={styles.calendarFooter}>{children}</div>
  </>;
}

export interface CalendarProps {
  label: string;
  defaultValue?: string | null;
  value?: string | null;
  onValueChange?: (value: string | null) => void;
  min?: string;
  max?: string;
  disabled?: boolean;
  className?: string;
}

export function Calendar({ label, onValueChange, className = '', min, max, disabled = false, ...props }: CalendarProps) {
  const [controller] = useState(() => createCalendarController());
  const today = useLocalToday();
  const bounds = calendarBounds(today, min, max);
  const canSelectToday = today !== null && (!bounds.min || today >= bounds.min) && (!bounds.max || today <= bounds.max);
  return <CalendarRoot {...props} {...bounds} controller={controller} disabled={disabled} onValueChange={value => { if (value === null || typeof value === 'string') onValueChange?.(value); }}
    mode="single" locale="ja-JP" fixedWeeks={false} showOutsideDays={false} role="group" aria-label={label} className={cn(styles.calendar, className)}>
    <CalendarPanel>
      <Button variant="text" size="sm" disabled={disabled} onClick={() => controller.setValue(null)}>削除</Button>
      <Button variant="outline" size="sm" disabled={disabled || !canSelectToday} onClick={() => {
        if (!canSelectToday) return;
        controller.setMonth(today.slice(0, 7));
        controller.setValue(today);
      }}>今日</Button>
    </CalendarPanel>
  </CalendarRoot>;
}

export interface DatePickerProps extends Omit<CalendarProps, 'value'> {
  name?: string;
  description?: string;
  required?: boolean;
  readOnly?: boolean;
  layout?: 'consolidated' | 'separated';
  withCalendar?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function DatePicker({ label, name, description, defaultValue = null, onValueChange, min, max,
  required = false, disabled = false, readOnly = false, layout = 'consolidated', withCalendar = false, size = 'md', className = '' }: DatePickerProps) {
  const id = useId();
  const today = useLocalToday(withCalendar);
  const inputs = useRef<Partial<Record<keyof DateFields, HTMLInputElement | null>>>({});
  const [draft, setDraft] = useState(() => fromDate(defaultValue));
  const [visited, setVisited] = useState(false);
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() => todayDate().slice(0, 7));
  const bounds = calendarBounds(today, min, max);
  if (open && (!withCalendar || disabled || readOnly)) setOpen(false);
  const { value, problem } = validateDate(draft, required, min, max);
  const error = !disabled && !readOnly && visited ? problem : '';
  const separated = layout === 'separated';
  const parts = separated ? separatedFields : consolidatedFields;
  const describedBy = [description && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

  useEffect(() => { inputs.current.year?.setCustomValidity(problem); }, [problem]);
  useEffect(() => {
    const form = inputs.current.year?.form;
    function reset(event: Event) { setTimeout(() => {
      if (event.defaultPrevented) return;
      const next = fromDate(defaultValue);
      setDraft(next);
      setVisited(false);
      setOpen(false);
      onValueChange?.(validateDate(next, required, min, max).value);
    }); }
    form?.addEventListener('reset', reset);
    return () => form?.removeEventListener('reset', reset);
  }, [defaultValue, required, min, max, onValueChange]);

  function update(next: DateFields) {
    if (readOnly || disabled || inputs.current.year?.matches(':disabled')) return;
    setDraft(next);
    const { value: nextValue } = validateDate(next, required, min, max);
    if (value !== nextValue) onValueChange?.(nextValue);
  }
  return <fieldset className={cn(styles.root, className)} disabled={disabled} aria-describedby={describedBy}
    onBlur={e => { if (!open && !e.currentTarget.contains(e.relatedTarget)) setVisited(true); }}>
    <legend>{label}</legend>
    {description && <p id={`${id}-hint`}>{description}</p>}
    <input type="hidden" name={name} value={value ?? ''} />
    <div className={styles.controls} data-size={size}>
      <div className={parts.inputs} data-error={!!error || undefined} data-disabled={disabled || undefined} data-readonly={readOnly || undefined}>
        {order.map((key, index) => <label key={key} className={parts[key]}>
          <span className={parts.label}>{fields[key]}</span>
          <input type="text" inputMode="numeric" maxLength={key === 'year' ? 4 : 2} className={parts.input} value={draft[key]}
            required={required} disabled={disabled} readOnly={readOnly} aria-invalid={error ? true : undefined} aria-describedby={describedBy}
            ref={node => { inputs.current[key] = node; }} onInvalid={() => setVisited(true)} onChange={e => update({ ...draft, [key]: e.target.value })}
            onKeyDown={e => {
              const field = e.currentTarget;
              if (separated || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || field.selectionStart !== field.selectionEnd) return;
              const target = e.key === 'ArrowLeft' && field.selectionStart === 0 ? order[index - 1]
                : e.key === 'ArrowRight' && field.selectionEnd === field.value.length ? order[index + 1] : undefined;
              if (target) { e.preventDefault(); inputs.current[target]?.focus(); }
            }} />
        </label>)}
      </div>
      {withCalendar && <Popover modal open={open} onOpenChange={next => {
          if (next) {
            const month = `${draft.year}-${draft.month.padStart(2, '0')}`;
            if (isISODate(`${month}-01`)) setViewMonth(month);
          }
          setOpen(next);
        }}>
        <PopoverTrigger className={styles.calendarButton} disabled={disabled || readOnly} aria-label={`${label}をカレンダーから選択`}>
          <svg className={styles.calendarIcon} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 16.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5ZM5 22a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1V2h2v2h8V2h2v2h1a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5Zm0-2h14V10H5v10Z" /></svg>
          <svg className={styles.calendarChevron} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 17.1 3 8l1-1 8 8 8-8 1 1Z" /></svg>
        </PopoverTrigger>
        <PopoverContent className={cn(styles.calendar, styles.popover)}
          initialFocus='[role="gridcell"][tabindex="0"]' finalFocus="trigger" align="start" sideOffset={4}>
          <PopoverTitle className="sr-only">{label}のカレンダー</PopoverTitle>
          <DatePickerRoot mode="single" locale="ja-JP" open={open} onOpenChange={setOpen} disabled={disabled} readOnly={readOnly}
            value={value && value === clampDate(value, bounds.min, bounds.max) ? value : null}
            month={clampDate(`${viewMonth}-01`, bounds.min, bounds.max).slice(0, 7)} onMonthChange={setViewMonth}
            fixedWeeks={false} showOutsideDays={false} {...bounds}
            onValueChange={next => { if (typeof next === 'string' || next === null) { update(fromDate(next)); setVisited(false); } }}>
            <CalendarPanel>
              <Button variant="text" size="sm" onClick={() => { update(fromDate(null)); setVisited(false); setOpen(false); }}>削除</Button>
              <DatePickerPreset value={today} disabled={!today} render={<Button variant="outline" size="sm" />}>今日</DatePickerPreset>
            </CalendarPanel>
          </DatePickerRoot>
        </PopoverContent>
      </Popover>}
    </div>
    {error && <p className={styles.errorText} id={`${id}-error`} aria-live="polite">{error}</p>}
  </fieldset>;
}
