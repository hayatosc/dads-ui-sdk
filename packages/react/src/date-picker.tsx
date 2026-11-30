'use client';

import { cn } from 'cn';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { clampDate, formatDate, todayDate } from '@ui-sdk/core/date';
import { Calendar as CalendarRoot, createCalendarController } from '@ui-sdk/react/calendar';
import {
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekdays,
  CalendarWeeks,
  CalendarYearSelect,
  DatePicker as DatePickerRoot,
  DatePickerPreset,
} from '@ui-sdk/react/date-picker';
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@ui-sdk/react/popover';
import { Button } from './button';
import { FieldChevron } from './field-parts';
import { selectStyles } from './select';
import {
  type DateFields,
  validateDate,
  fromDate,
  calendarBounds,
  dateFieldsMonth,
} from '@dads-ui/core/date-picker.model';
import {
  styles,
  consolidatedFields,
  separatedFields,
  visuallyHidden,
} from '@dads-ui/styles/date-picker';
import '@dads-ui/styles/theme.css';

const fields = { year: '年', month: '月', day: '日' };

const order = ['year', 'month', 'day'] as const;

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
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [enabled]);
  return today;
}

function CalendarPanel({ children }: { children: ReactNode }) {
  const step = <Button variant="outline" size="sm" className={styles.calendarNavButton} />;
  return (
    <>
      <div className={styles.calendarControls}>
        <span className={selectStyles.root}>
          <span className={selectStyles.control}>
            <CalendarYearSelect
              className={selectStyles.select}
              data-size="sm"
              aria-label="表示する年"
            >
              {(state) =>
                state.options.map((option) => (
                  <option key={option.value} value={option.value} disabled={option.disabled}>
                    {option.value}年(
                    {formatDate(
                      `${String(option.value).padStart(4, '0')}-01-01`,
                      'ja-JP-u-ca-japanese',
                      { year: 'numeric', era: 'long' },
                    )}
                    )
                  </option>
                ))
              }
            </CalendarYearSelect>
            <FieldChevron className={selectStyles.chevron} />
          </span>
        </span>
        <div className={styles.calendarNavigation}>
          <CalendarPrevious render={step} aria-label="前の月">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path
                fill="currentColor"
                d="m5.27 8 5.33-5.33-.93-.94L3.4 8l6.27 6.27.93-.94L5.27 8Z"
              />
            </svg>
          </CalendarPrevious>
          <CalendarHeading>
            {(state) => (
              <>
                <span className={visuallyHidden}>{state.month.slice(0, 4)}年</span>
                {Number(state.month.slice(5, 7))}月
              </>
            )}
          </CalendarHeading>
          <CalendarNext render={step} aria-label="次の月">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path
                fill="currentColor"
                d="m6 1.73-.93.94L10.4 8l-5.33 5.33.93.94L12.27 8 6 1.73Z"
              />
            </svg>
          </CalendarNext>
        </div>
      </div>
      <CalendarGrid className={styles.calendarGrid}>
        <CalendarWeekdays />
        <CalendarWeeks>
          {(cell) => (
            <CalendarDay value={cell.date}>
              <span>{Number(cell.date.slice(8))}</span>
            </CalendarDay>
          )}
        </CalendarWeeks>
      </CalendarGrid>
      <div className={styles.calendarFooter}>{children}</div>
    </>
  );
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

export function Calendar({
  label,
  onValueChange,
  className = '',
  min,
  max,
  disabled = false,
  ...props
}: CalendarProps) {
  const [controller] = useState(() => createCalendarController());
  const today = useLocalToday();
  const bounds = calendarBounds(today, min, max);
  const canSelectToday =
    today !== null && (!bounds.min || today >= bounds.min) && (!bounds.max || today <= bounds.max);
  return (
    <CalendarRoot
      {...props}
      {...bounds}
      controller={controller}
      disabled={disabled}
      onValueChange={(value) => {
        if (value === null || typeof value === 'string') onValueChange?.(value);
      }}
      mode="single"
      locale="ja-JP"
      fixedWeeks={false}
      showOutsideDays={false}
      role="group"
      aria-label={label}
      className={cn(styles.calendar, className)}
    >
      <CalendarPanel>
        <Button
          variant="text"
          size="sm"
          disabled={disabled}
          onClick={() => controller.setValue(null)}
        >
          削除
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled || !canSelectToday}
          onClick={() => {
            if (!canSelectToday) return;
            controller.setMonth(today.slice(0, 7));
            controller.setValue(today);
          }}
        >
          今日
        </Button>
      </CalendarPanel>
    </CalendarRoot>
  );
}

export interface DatePickerProps extends Omit<CalendarProps, 'value'> {
  name?: string;
  description?: string;
  required?: boolean;
  readOnly?: boolean;
  'aria-disabled'?: boolean | 'true' | 'false';
  layout?: 'consolidated' | 'separated';
  withCalendar?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function DatePicker({
  label,
  name,
  description,
  defaultValue = null,
  onValueChange,
  min,
  max,
  required = false,
  disabled = false,
  readOnly = false,
  'aria-disabled': ariaDisabled,
  layout = 'consolidated',
  withCalendar = false,
  size = 'md',
  className = '',
}: DatePickerProps) {
  const id = useId();
  const today = useLocalToday(withCalendar);
  const inputs = useRef<Partial<Record<keyof DateFields, HTMLInputElement | null>>>({});
  const [draft, setDraft] = useState(() => fromDate(defaultValue));
  const [visited, setVisited] = useState(false);
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() => todayDate().slice(0, 7));
  const bounds = calendarBounds(today, min, max);
  // DADS keeps an aria-disabled field focusable and read-only rather than natively disabled.
  const inert = ariaDisabled === true || ariaDisabled === 'true';
  if (open && (!withCalendar || disabled || readOnly || inert)) setOpen(false);
  const { value, problem } = validateDate(draft, required, min, max);
  const error = !disabled && !readOnly && !inert && visited ? problem : '';
  const separated = layout === 'separated';
  const parts = separated ? separatedFields : consolidatedFields;
  const describedBy =
    [description && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

  useEffect(() => {
    inputs.current.year?.setCustomValidity(problem);
  }, [problem]);
  useEffect(() => {
    const form = inputs.current.year?.form;
    function reset(event: Event) {
      setTimeout(() => {
        if (event.defaultPrevented) return;
        const next = fromDate(defaultValue);
        setDraft(next);
        setVisited(false);
        setOpen(false);
        onValueChange?.(validateDate(next, required, min, max).value);
      });
    }
    form?.addEventListener('reset', reset);
    return () => form?.removeEventListener('reset', reset);
  }, [defaultValue, required, min, max, onValueChange]);

  function update(next: DateFields) {
    if (readOnly || disabled || inert || inputs.current.year?.matches(':disabled')) return;
    setDraft(next);
    const { value: nextValue } = validateDate(next, required, min, max);
    if (value !== nextValue) onValueChange?.(nextValue);
  }
  return (
    <fieldset
      className={cn(styles.root, className)}
      disabled={disabled}
      aria-describedby={describedBy}
      onBlur={(e) => {
        if (!open && !e.currentTarget.contains(e.relatedTarget)) setVisited(true);
      }}
    >
      <legend>{label}</legend>
      {description && <p id={`${id}-hint`}>{description}</p>}
      <input type="hidden" name={name} value={value ?? ''} />
      <div className={styles.controls} data-size={size}>
        <div
          className={parts.inputs}
          data-error={!!error || undefined}
          data-disabled={disabled || inert || undefined}
          data-readonly={readOnly || undefined}
        >
          {order.map((key, index) => (
            <label key={key} className={parts[key]}>
              <span className={parts.label}>{fields[key]}</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={key === 'year' ? 4 : 2}
                className={parts.input}
                value={draft[key]}
                required={required}
                disabled={disabled}
                readOnly={readOnly || inert}
                aria-disabled={ariaDisabled}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy}
                ref={(node) => {
                  inputs.current[key] = node;
                }}
                onInvalid={() => setVisited(true)}
                onChange={(e) => update({ ...draft, [key]: e.target.value })}
                onKeyDown={(e) => {
                  const field = e.currentTarget;
                  if (
                    separated ||
                    e.shiftKey ||
                    e.ctrlKey ||
                    e.altKey ||
                    e.metaKey ||
                    field.selectionStart !== field.selectionEnd
                  )
                    return;
                  const target =
                    e.key === 'ArrowLeft' && field.selectionStart === 0
                      ? order[index - 1]
                      : e.key === 'ArrowRight' && field.selectionEnd === field.value.length
                        ? order[index + 1]
                        : undefined;
                  if (target) {
                    e.preventDefault();
                    inputs.current[target]?.focus();
                  }
                }}
              />
            </label>
          ))}
        </div>
        {withCalendar && (
          <Popover
            modal
            open={open}
            onOpenChange={(next) => {
              if (next && inert) return;
              if (next) {
                const month = dateFieldsMonth(draft);
                if (month) setViewMonth(month);
              }
              setOpen(next);
            }}
          >
            <PopoverTrigger
              className={styles.calendarButton}
              disabled={disabled || readOnly}
              aria-disabled={ariaDisabled}
              aria-label={`${label}をカレンダーから選択`}
            >
              <svg className={styles.calendarIcon} viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M9 16.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5ZM5 22a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1V2h2v2h8V2h2v2h1a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5Zm0-2h14V10H5v10Z"
                />
              </svg>
              <svg className={styles.calendarChevron} viewBox="0 0 24 24" aria-hidden="true">
                <path fill="currentColor" d="M12 17.1 3 8l1-1 8 8 8-8 1 1Z" />
              </svg>
            </PopoverTrigger>
            <PopoverContent
              className={cn(styles.calendar, styles.popover)}
              initialFocus='[role="gridcell"][tabindex="0"]'
              finalFocus="trigger"
              align="start"
              sideOffset={4}
            >
              <PopoverTitle className={visuallyHidden}>{label}のカレンダー</PopoverTitle>
              <DatePickerRoot
                mode="single"
                locale="ja-JP"
                open={open}
                onOpenChange={setOpen}
                disabled={disabled}
                readOnly={readOnly}
                value={value && value === clampDate(value, bounds.min, bounds.max) ? value : null}
                month={clampDate(`${viewMonth}-01`, bounds.min, bounds.max).slice(0, 7)}
                onMonthChange={setViewMonth}
                fixedWeeks={false}
                showOutsideDays={false}
                {...bounds}
                onValueChange={(next) => {
                  if (typeof next === 'string' || next === null) {
                    update(fromDate(next));
                    setVisited(false);
                  }
                }}
              >
                <CalendarPanel>
                  <Button
                    variant="text"
                    size="sm"
                    onClick={() => {
                      update(fromDate(null));
                      setVisited(false);
                      setOpen(false);
                    }}
                  >
                    削除
                  </Button>
                  <DatePickerPreset
                    value={today}
                    disabled={!today}
                    render={<Button variant="outline" size="sm" />}
                  >
                    今日
                  </DatePickerPreset>
                </CalendarPanel>
              </DatePickerRoot>
            </PopoverContent>
          </Popover>
        )}
      </div>
      {error && (
        <p className={styles.errorText} id={`${id}-error`}>
          {error}
        </p>
      )}
    </fieldset>
  );
}
