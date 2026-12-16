'use client';

import { cn } from '@dads-ui/styles/dads-cn';
import { Switch as SdkSwitch, SwitchThumb } from '@ui-sdk/react/switch';
import type { ComponentProps } from 'react';
import { Field, FieldGroup, useFieldGroupAssociation } from '../field-parts';
import type { FieldText } from '../field-parts';
import { styles } from '@dads-ui/styles/switch';
import '@dads-ui/styles/theme.css';

export type SwitchProps = Omit<
  ComponentProps<typeof SdkSwitch>,
  'type' | 'role' | 'children' | 'render' | 'className' | 'aria-checked'
> &
  FieldText & { className?: string };

export function Switch({
  label,
  supportText,
  errorText,
  className,
  onKeyDownCapture,
  required,
  ...props
}: SwitchProps) {
  const editableRequired = required === true && !props.readOnly;
  return (
    <Field
      label={label}
      supportText={supportText}
      errorText={errorText}
      id={props.id}
      required={editableRequired}
      disabled={props.disabled}
      readOnly={props.readOnly}
      aria-invalid={props['aria-invalid']}
      aria-describedby={props['aria-describedby']}
    >
      {(control) => (
        <span className={styles.switchOnOff}>
          <SdkSwitch
            {...props}
            {...control}
            required={editableRequired}
            className={cn(styles.switchOnOffButton, className)}
            onKeyDownCapture={(event) => {
              onKeyDownCapture?.(event);
              if (event.key !== 'Enter' || event.defaultPrevented) return;
              // DADS uses Enter to toggle immediately. The SDK otherwise submits its form.
              event.preventDefault();
              event.stopPropagation();
              if (!event.repeat) event.currentTarget.click();
            }}
          >
            <span className={styles.switchOnOffTrack} aria-hidden="true">
              <SwitchThumb className={styles.switchOnOffThumb}>
                <svg className={styles.switchOnOffIcon} width="24" height="24" viewBox="0 0 24 24">
                  <path d="m10.4 16.3-4.1-4.1 1.2-1.3 2.9 2.9 6-6.1 1.3 1.2z" fill="currentColor" />
                </svg>
              </SwitchThumb>
            </span>
          </SdkSwitch>
        </span>
      )}
    </Field>
  );
}

type ModeOption = { label: string; value: string };
export type SwitchModeProps = FieldText & {
  options: readonly [ModeOption, ModeOption];
  value: string;
  onValueChange: (value: string) => void;
  name?: string;
  disabled?: boolean;
  className?: string;
};

// DADS mode switches have two focusable buttons with complementary states,
// unlike the SDK's single on/off switch. Pressing either toggles the mode.
function ModeButtons({
  options: [left, right],
  value,
  onValueChange,
  name,
  disabled,
  className,
}: Omit<SwitchModeProps, keyof FieldText>) {
  const association = useFieldGroupAssociation();
  const next = value === left.value ? right.value : left.value;
  function optionButton(option: ModeOption) {
    return (
      <button
        {...association}
        type="button"
        role="switch"
        className={styles.switchModeOption}
        aria-checked={value === option.value}
        disabled={disabled}
        onClick={() => onValueChange(next)}
      >
        {option.label}
      </button>
    );
  }
  return (
    <>
      <span className={cn(styles.switchMode, className)}>
        {optionButton(left)}
        <span className={styles.switchModeControl} aria-hidden="true">
          <span className={styles.switchModeRail}>
            <span className={styles.switchModeThumb} />
          </span>
        </span>
        {optionButton(right)}
      </span>
      {name && <input type="hidden" name={name} value={value} disabled={disabled} />}
    </>
  );
}

export function SwitchMode({ label, supportText, errorText, ...mode }: SwitchModeProps) {
  return (
    <FieldGroup label={label} supportText={supportText} errorText={errorText}>
      <ModeButtons {...mode} />
    </FieldGroup>
  );
}
