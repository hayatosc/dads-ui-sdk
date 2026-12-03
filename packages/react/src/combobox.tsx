'use client';

import { cn } from '@dads-ui/styles/dads-cn';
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
import { comboboxCopy } from '@dads-ui/core/combobox.model';
import { useDadsCombobox, type ComboboxProps } from './combobox.hook';
import { styles } from '@dads-ui/styles/combobox';
import '@dads-ui/styles/theme.css';

export type { ComboboxProps } from './combobox.hook';

export function Combobox(props: ComboboxProps) {
  const { label, description, error, options, className } = props;
  const view = useDadsCombobox(props);
  const { selection } = view;
  const input = <ComboboxInput className={styles.input} autoFocus={selection} {...view.input} />;
  return (
    <div
      className={cn(styles.root, className)}
      onFocus={(event) => view.focusInvalid(event.target)}
    >
      <ComboboxRoot<string> {...view.root} itemToLabel={(item) => item}>
        {selection ? (
          <label id={view.labelId} htmlFor={view.trigger.id}>
            {label}
          </label>
        ) : (
          <ComboboxLabel>{label}</ComboboxLabel>
        )}
        {description && <p id={view.hintId}>{description}</p>}
        {selection ? (
          <ComboboxTrigger ref={view.setAnchor} {...view.trigger} className={styles.trigger}>
            <span id={view.valueId}>
              <ComboboxValue>{(state) => state.label || comboboxCopy.placeholder}</ComboboxValue>
            </span>
            <span aria-hidden="true">⌄</span>
          </ComboboxTrigger>
        ) : (
          <div className={styles.search}>
            <SearchIcon />
            {input}
          </div>
        )}
        <ComboboxContent className={styles.popup} {...(selection && { anchor: view.anchor })}>
          {selection && (
            <div className={styles.search}>
              <SearchIcon />
              {input}
            </div>
          )}
          <ComboboxEmpty>{comboboxCopy.empty}</ComboboxEmpty>
          <ComboboxList {...view.list}>
            {options.map((option) => (
              <ComboboxItem key={option} value={option} label={option} className={styles.option}>
                <ComboboxItemText>{option}</ComboboxItemText>
                <ComboboxItemIndicator aria-hidden="true">✓</ComboboxItemIndicator>
              </ComboboxItem>
            ))}
          </ComboboxList>
        </ComboboxContent>
        {error && (
          <p id={view.errorId} className={styles.error}>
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
