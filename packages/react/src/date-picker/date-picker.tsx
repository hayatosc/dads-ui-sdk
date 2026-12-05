'use client';

import { cn } from '@dads-ui/styles/dads-cn';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { todayDate } from '@ui-sdk/core/date';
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
import { Button } from '../button';
import { FieldChevron } from '../field-parts';
import { selectStyles } from '../select';
import {
  type DateFields,
  validateDate,
  visibleDateError,
  fromDate,
  calendarBounds,
  dateFieldsMonth,
  calendarDateInBounds,
  calendarDayNumber,
  calendarHeadingMonth,
  calendarHeadingYear,
  calendarLabels,
  datePickerAvailability,
  datePickerCalendarLabels,
  calendarMonthInBounds,
  calendarYearLabel,
  adjacentDateField,
  dateFieldLabels,
  dateFieldMaxLength,
  dateFieldOrder,
} from '@dads-ui/core/date-picker.model';
import {
  styles,
  consolidatedFields,
  separatedFields,
  visuallyHidden,
} from '@dads-ui/styles/date-picker';
import '@dads-ui/styles/theme.css';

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
              aria-label={calendarLabels.year}
            >
              {(state) =>
                state.options.map((option) => (
                  <option key={option.value} value={option.value} disabled={option.disabled}>
                    {calendarYearLabel(option.value)}
                  </option>
                ))
              }
            </CalendarYearSelect>
            <FieldChevron className={selectStyles.chevron} />
          </span>
        </span>
        <div className={styles.calendarNavigation}>
          <CalendarPrevious render={step} aria-label={calendarLabels.previous}>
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
                <span className={visuallyHidden}>{calendarHeadingYear(state.month)}</span>
                {calendarHeadingMonth(state.month)}
              </>
            )}
          </CalendarHeading>
          <CalendarNext render={step} aria-label={calendarLabels.next}>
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
              <span>{calendarDayNumber(cell.date)}</span>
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
  const allowedToday = calendarDateInBounds(today, bounds);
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
          {calendarLabels.clear}
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled || !allowedToday}
          onClick={() => {
            if (!allowedToday) return;
            controller.setMonth(allowedToday.slice(0, 7));
            controller.setValue(allowedToday);
          }}
        >
          {calendarLabels.today}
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
  const calendarNames = datePickerCalendarLabels(label);
  const today = useLocalToday(withCalendar);
  const inputs = useRef<Partial<Record<keyof DateFields, HTMLInputElement | null>>>({});
  const [draft, setDraft] = useState(() => fromDate(defaultValue));
  const [visited, setVisited] = useState(false);
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() => todayDate().slice(0, 7));
  const bounds = calendarBounds(today, min, max);
  // DADS keeps an aria-disabled field focusable and read-only rather than natively disabled.
  const { inert, editable, calendarAvailable } = datePickerAvailability({
    withCalendar,
    disabled,
    readOnly,
    ariaDisabled,
  });
  if (open && !calendarAvailable) setOpen(false);
  const { value, problem } = validateDate(draft, required, min, max);
  const error = visibleDateError(problem, visited, disabled, readOnly, inert);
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
    if (!editable || inputs.current.year?.matches(':disabled')) return;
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
          {dateFieldOrder.map((key, index) => (
            <label key={key} className={parts[key]}>
              <span className={parts.label}>{dateFieldLabels[key]}</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={dateFieldMaxLength[key]}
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
                  const { selectionStart, selectionEnd, value } = e.currentTarget;
                  const target = adjacentDateField(index, separated, e, {
                    selectionStart,
                    selectionEnd,
                    valueLength: value.length,
                  });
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
              aria-label={calendarNames.trigger}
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
              <PopoverTitle className={visuallyHidden}>{calendarNames.dialog}</PopoverTitle>
              <DatePickerRoot
                mode="single"
                locale="ja-JP"
                open={open}
                onOpenChange={setOpen}
                disabled={disabled}
                readOnly={readOnly}
                value={calendarDateInBounds(value, bounds)}
                month={calendarMonthInBounds(viewMonth, bounds)}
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
                    {calendarLabels.clear}
                  </Button>
                  <DatePickerPreset
                    value={today}
                    disabled={!today}
                    render={<Button variant="outline" size="sm" />}
                  >
                    {calendarLabels.today}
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
