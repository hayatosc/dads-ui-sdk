'use client';

import { cn } from 'cn';
import { useId, useRef, useState } from 'react';
import {
  Combobox as ComboboxRoot,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxItemText,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from '@ui-sdk/react/combobox';
import {
  acceptsChange,
  announce,
  listedValue,
  returnsToTrigger,
  type ComboboxMode,
} from '@dads-ui/core/combobox.model';
import { styles } from '@dads-ui/styles/combobox';
import '@dads-ui/styles/theme.css';

export interface ComboboxProps {
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  mode: ComboboxMode;
  label: string;
  /** Each distinct label is also its submitted value. */
  options: readonly string[];
  description?: string;
  error?: string;
  className?: string;
}

export function Combobox({
  label,
  mode,
  options,
  description,
  error,
  className = '',
  name,
  required = false,
  disabled = false,
  ...valueProps
}: ComboboxProps) {
  const { value, defaultValue, onValueChange } = valueProps;
  const id = useId();
  const [button, setButton] = useState<HTMLButtonElement | null>(null);
  const [query, setQuery] = useState('');
  const returnFocus = useRef(false);
  const selection = mode === 'selection';
  const [uncontrolledSelection, setSelection] = useState(() => listedValue(defaultValue, options));
  const selected = listedValue(value === undefined ? uncontrolledSelection : value, options);
  if (selection && value === undefined && selected !== uncontrolledSelection)
    setSelection(selected);
  const descriptionIds =
    [description && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  const input = (
    <ComboboxInput
      className={styles.input}
      autoFocus={selection}
      aria-label={selection ? `${label}の候補を検索` : label}
      {...(!selection && { name, required })}
      aria-invalid={error ? true : undefined}
      aria-describedby={descriptionIds}
    />
  );
  return (
    <div
      className={cn(styles.root, className)}
      onFocus={(event) => {
        // Native validation focuses the SDK form control; its input is unmounted when the popup is closed.
        if (
          selection &&
          event.target.matches(':invalid') &&
          button?.getAttribute('aria-expanded') === 'false'
        )
          button.focus();
      }}
    >
      <ComboboxRoot<string>
        disabled={disabled}
        allowCustomValue={!selection}
        itemToLabel={(item) => item}
        announcement={announce}
        {...(selection
          ? {
              ...(name !== undefined && { name }),
              required,
              value: selected,
              // Leave controlled values alone on reset unless the caller supplied a default.
              ...((value === undefined || defaultValue !== undefined) && {
                defaultValue: listedValue(defaultValue, options),
              }),
              onValueChange(next, details) {
                if (!acceptsChange(mode, details.reason)) return details.cancel();
                if (value === undefined) setSelection(next);
                onValueChange?.(next);
              },
              query,
              onQueryChange: setQuery,
              onOpenChange(open, { reason }) {
                if (open) setQuery('');
                returnFocus.current = returnsToTrigger(mode, open, reason);
              },
              onOpenChangeComplete(open) {
                if (!open && returnFocus.current) button?.focus();
              },
            }
          : valueProps)}
      >
        {selection ? (
          <label id={`${id}-label`} htmlFor={`${id}-trigger`}>
            {label}
          </label>
        ) : (
          <ComboboxLabel>{label}</ComboboxLabel>
        )}
        {description && <p id={`${id}-hint`}>{description}</p>}
        {selection ? (
          <ComboboxTrigger
            ref={setButton}
            id={`${id}-trigger`}
            aria-labelledby={`${id}-label ${id}-value`}
            aria-describedby={descriptionIds}
            aria-invalid={error ? true : undefined}
            className={styles.trigger}
            aria-haspopup="listbox"
          >
            <span id={`${id}-value`}>
              <ComboboxValue>{(state) => state.label || '選択してください'}</ComboboxValue>
            </span>
            <span aria-hidden="true">⌄</span>
          </ComboboxTrigger>
        ) : (
          <div className={styles.search}>
            <SearchIcon />
            {input}
          </div>
        )}
        <ComboboxContent className={styles.popup} {...(selection && { anchor: button })}>
          {selection && (
            <div className={styles.search}>
              <SearchIcon />
              {input}
            </div>
          )}
          <ComboboxEmpty>該当する候補はありません。</ComboboxEmpty>
          <ComboboxList aria-label={`${label}の候補`}>
            {options.map((option) => (
              <ComboboxItem key={option} value={option} label={option} className={styles.option}>
                <ComboboxItemText>{option}</ComboboxItemText>
                <ComboboxItemIndicator aria-hidden="true">✓</ComboboxItemIndicator>
              </ComboboxItem>
            ))}
          </ComboboxList>
        </ComboboxContent>
        {error && (
          <p id={`${id}-error`} className={styles.error}>
            {error}
          </p>
        )}
      </ComboboxRoot>
    </div>
  );
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <circle cx="8" cy="8" r="5.5" />
      <path d="m12 12 5 5" />
    </svg>
  );
}
