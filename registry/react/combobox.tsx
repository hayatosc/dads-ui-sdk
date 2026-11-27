'use client';

import { cn } from 'cn';
import { useId, useRef, useState } from 'react';
import {
  Combobox as ComboboxRoot, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem,
  ComboboxItemIndicator, ComboboxItemText, ComboboxLabel, ComboboxList, ComboboxTrigger, ComboboxValue,
} from '@ui-sdk/react/combobox';
import './dads-theme.css';

const styles = {
  root: [
    'dads-combobox',
    'grid gap-2 w-[min(100%,24rem)] text-dads-gray-800',
    'font-dads text-base font-normal leading-normal',
    '[&>label]:font-bold',
    '[&_p]:m-0',
  ].join(' '),
  popup: [
    'dads-combobox__popup',
    'text-dads-gray-800 font-dads text-base font-normal',
    'leading-normal box-border z-1 w-(--anchor-width) max-w-[calc(100vw_-_1rem)]',
    'max-h-[min(24rem,var(--available-height))] overflow-y-auto p-2 border border-solid',
    'border-dads-gray-420 rounded-lg bg-dads-white',
    '[box-shadow:var(--elevation-1)]',
  ].join(' '),
  input: [
    'dads-combobox__input',
    'box-border w-full min-h-12 border border-solid border-dads-gray-600',
    'rounded-lg bg-dads-white py-2 px-4 text-inherit [font-family:inherit]',
    '[font-size:inherit] [font-weight:inherit] leading-[inherit] [font-style:inherit] ps-10',
    'aria-invalid:border-dads-error-1',
    'disabled:bg-dads-gray-50 disabled:text-dads-gray-600',
    'disabled:cursor-default',
  ].join(' '),
  trigger: [
    'dads-combobox__trigger',
    'box-border w-full min-h-12 border border-solid border-dads-gray-600',
    'rounded-lg bg-dads-white py-2 px-4 text-inherit [font-family:inherit]',
    '[font-size:inherit] [font-weight:inherit] leading-[inherit] [font-style:inherit] flex items-center',
    'justify-between text-start cursor-pointer',
    'aria-invalid:border-dads-error-1',
    'disabled:bg-dads-gray-50 disabled:text-dads-gray-600',
    'disabled:cursor-default',
  ].join(' '),
  search: [
    'dads-combobox__search',
    'relative',
    '[&>svg]:absolute [&>svg]:left-3 [&>svg]:top-1/2 [&>svg]:[translate:0_-50%] [&>svg]:pointer-events-none',
  ].join(' '),
  option: [
    'dads-combobox__option',
    '[&:not([hidden])]:flex [&:not([hidden])]:justify-between [&:not([hidden])]:items-center',
    '[&:not([hidden])]:gap-1 [&:not([hidden])]:min-h-11 [&:not([hidden])]:px-3',
    '[&:not([hidden])]:cursor-pointer',
    'data-highlighted:bg-dads-key-50 data-highlighted:[outline:1px_solid_var(--color-key-900)]',
    'data-highlighted:-outline-offset-1',
    'hover:bg-dads-key-50 hover:[outline:1px_solid_var(--color-key-900)] hover:-outline-offset-1',
    'aria-selected:text-dads-key-900 aria-selected:font-bold',
    '[&_mark]:bg-transparent [&_mark]:text-inherit [&_mark]:font-bold',
  ].join(' '),
  error: 'dads-combobox__error text-dads-error-1',
};

export interface ComboboxProps {
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  mode: 'selection' | 'suggestion';
  label: string;
  /** Each distinct label is also its submitted value. */
  options: readonly string[];
  description?: string;
  error?: string;
  className?: string;
}

function listedValue(value: string | null | undefined, options: readonly string[]) {
  return value != null && options.includes(value) ? value : null;
}

export function Combobox({ label, mode, options, description, error, className = '', name, required = false, disabled = false,
  ...valueProps }: ComboboxProps) {
  const { value, defaultValue, onValueChange } = valueProps;
  const id = useId();
  const [button, setButton] = useState<HTMLButtonElement | null>(null);
  const [query, setQuery] = useState('');
  const returnFocus = useRef(false);
  const selection = mode === 'selection';
  const [uncontrolledSelection, setSelection] = useState(() => listedValue(defaultValue, options));
  const selected = listedValue(value === undefined ? uncontrolledSelection : value, options);
  if (selection && value === undefined && selected !== uncontrolledSelection) setSelection(selected);
  const descriptionIds = [description && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  const input = <ComboboxInput className={styles.input} autoFocus={selection} aria-label={selection ? `${label}の候補を検索` : label}
    {...(!selection && { name, required })} aria-invalid={error ? true : undefined} aria-describedby={descriptionIds} />;
  return <div className={cn(styles.root, className)} onFocus={event => {
    // Native validation focuses the SDK form control; its input is unmounted when the popup is closed.
    if (selection && event.target.matches(':invalid') && button?.getAttribute('aria-expanded') === 'false') button.focus();
  }}>
    <ComboboxRoot<string> disabled={disabled} allowCustomValue={!selection} itemToLabel={item => item}
      announcement={change => change.type === 'results' ? `候補は${change.count}件です。` : `${change.label}を解除しました。`}
      {...(selection ? { ...(name !== undefined && { name }), required, value: selected,
        // Leave controlled values alone on reset unless the caller supplied a default.
        ...((value === undefined || defaultValue !== undefined) && { defaultValue: listedValue(defaultValue, options) }),
        onValueChange(next, details) {
          if (details.reason === 'input-change') return details.cancel(); // Only the popup filter was cleared.
          if (value === undefined) setSelection(next);
          onValueChange?.(next);
        },
        query, onQueryChange: setQuery,
        onOpenChange(open, { reason }) { if (open) setQuery(''); returnFocus.current = !open && (reason === 'item-press' || reason === 'escape-key'); },
        onOpenChangeComplete(open) { if (!open && returnFocus.current) button?.focus(); },
      } : valueProps)}>
      {selection ? <label id={`${id}-label`} htmlFor={`${id}-trigger`}>{label}</label> : <ComboboxLabel>{label}</ComboboxLabel>}
      {description && <p id={`${id}-hint`}>{description}</p>}
      {selection ? <ComboboxTrigger ref={setButton} id={`${id}-trigger`} aria-labelledby={`${id}-label ${id}-value`} aria-describedby={descriptionIds} aria-invalid={error ? true : undefined}
        className={styles.trigger} aria-haspopup="listbox">
        <span id={`${id}-value`}><ComboboxValue>{state => state.label || '選択してください'}</ComboboxValue></span><span aria-hidden="true">⌄</span>
      </ComboboxTrigger> : <div className={styles.search}><SearchIcon />{input}</div>}
      <ComboboxContent className={styles.popup} {...(selection && { anchor: button })}>
        {selection && <div className={styles.search}><SearchIcon />{input}</div>}
        <ComboboxEmpty>該当する候補はありません。</ComboboxEmpty>
        <ComboboxList aria-label={`${label}の候補`}>
          {options.map(option => <ComboboxItem key={option} value={option} label={option} className={styles.option}>
            <ComboboxItemText>{option}</ComboboxItemText><ComboboxItemIndicator aria-hidden="true">✓</ComboboxItemIndicator>
          </ComboboxItem>)}
        </ComboboxList>
      </ComboboxContent>
      {error && <p id={`${id}-error`} className={styles.error}>{error}</p>}
    </ComboboxRoot>
  </div>;
}

function SearchIcon() {
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="8" cy="8" r="5.5" /><path d="m12 12 5 5" /></svg>;
}
