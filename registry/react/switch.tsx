'use client';

import { cn } from 'cn';
import { Switch as SdkSwitch, SwitchThumb } from '@ui-sdk/react/switch';
import type { ComponentProps } from 'react';
import { Field, FieldGroup, useFieldGroupAssociation } from './field-parts';
import type { FieldText } from './field-parts';
import './dads-theme.css';

const styles = {
  switchOnOff: 'dads-switch-on-off inline-flex items-center',
  switchOnOffButton: [
    'dads-switch-on-off__button group/switch relative shrink-0 select-none border-0 bg-transparent p-0 [font:inherit] [-webkit-tap-highlight-color:transparent] before:absolute before:inset-x-0 before:-inset-y-1',
    'focus-visible:rounded-full focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-dads-black focus-visible:ring-2 focus-visible:ring-dads-yellow-300',
    'text-dads-gray-800 aria-checked:text-dads-key-900 enabled:not-aria-disabled:hover:text-dads-black enabled:not-aria-disabled:aria-checked:hover:text-dads-key-1100',
    'disabled:text-dads-gray-300 aria-disabled:text-dads-gray-300 enabled:not-aria-disabled:hover:*:ring-4 enabled:not-aria-disabled:hover:*:ring-dads-gray-420 enabled:not-aria-disabled:hover:active:*:ring-6 enabled:not-aria-disabled:hover:active:*:ring-dads-gray-600',
  ].join(' '),
  switchOnOffTrack: [
    'dads-switch-on-off__track relative block w-14 rounded-full border-2 border-dads-gray-600 bg-dads-white p-1',
    'group-aria-checked/switch:border-current group-aria-checked/switch:bg-dads-key-50 group-hover/switch:border-current',
    'group-disabled/switch:border-current group-disabled/switch:bg-dads-gray-50 group-aria-disabled/switch:border-current group-aria-disabled/switch:bg-dads-gray-50',
    'forced-colors:forced-color-adjust-none forced-colors:bg-[Canvas] forced-colors:border-current forced-colors:text-[ButtonText] forced-colors:group-aria-checked/switch:text-[Highlight] forced-colors:group-disabled/switch:text-[GrayText] forced-colors:group-aria-disabled/switch:text-[GrayText]',
  ].join(' '),
  switchOnOffThumb:
    'dads-switch-on-off__thumb block size-6 rounded-full bg-current group-aria-checked/switch:ml-auto',
  switchOnOffIcon:
    'dads-switch-on-off__icon hidden size-6 shrink-0 text-dads-white group-aria-checked/switch:block forced-colors:text-[Canvas]',
  switchMode: [
    'dads-switch-mode',
    'isolate inline-flex items-center gap-4 text-dads-gray-800 font-normal',
    'text-base leading-none font-dads tracking-[0.02em]',
    '[&:has(:disabled,[aria-disabled=true])]:text-dads-gray-300',
    'forced-colors:[&:has(:disabled)]:text-[GrayText]',
    'forced-colors:[&:has([aria-disabled=true])]:text-[GrayText]',
  ].join(' '),
  switchModeOption: [
    'dads-switch-mode__option',
    'relative flex self-stretch items-center border-0 bg-transparent p-0 text-inherit',
    '[font-family:inherit] [font-size:inherit] [font-weight:inherit] leading-[inherit] [font-style:inherit]',
    'tracking-[inherit] [text-align:inherit] [-webkit-tap-highlight-color:transparent] select-none',
    `before:absolute before:[inset:-0.5rem_0] before:content-['']`,
    `after:absolute after:inset-0 after:content-['']`,
    '[&:first-of-type::before]:right-[calc(-1_*_(60_+_16)_/_16_*_1rem)]',
    '[&:first-of-type::after]:right-[calc(-1_*_(60_+_16)_/_16_*_1rem)]',
    '[&:last-of-type::before]:left-[calc(-1_*_(60_+_16)_/_16_*_1rem)]',
    '[&:last-of-type::after]:left-[calc(-1_*_(60_+_16)_/_16_*_1rem)]',
    'aria-checked:-z-1',
    'focus-visible:[outline:none] focus-visible:shadow-none',
    'focus-visible:after:[outline:0.25rem_solid_var(--color-neutral-black)]',
    'focus-visible:after:outline-offset-2',
    'focus-visible:after:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    'focus-visible:after:rounded-full',
    'aria-disabled:focus-visible:before:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    'forced-colors:focus-visible:after:outline-[Highlight]',
  ].join(' '),
  switchModeControl: [
    'dads-switch-mode__control',
    'relative box-border shrink-0 w-15 rounded-full p-1.5 pointer-events-none',
    '[@media(hover:hover)]:[.dads-switch-mode:hover_&]:[box-shadow:0_0_0_0.25rem_var(--color-neutral-solid-gray-420)]',
    '[@media(hover:hover)]:[.dads-switch-mode:active_&]:[box-shadow:0_0_0_0.375rem_var(--color-neutral-solid-gray-600)]',
    '[.dads-switch-mode:has(:disabled,[aria-disabled=true])_&]:shadow-none',
    'forced-colors:forced-color-adjust-none',
  ].join(' '),
  switchModeRail: [
    'dads-switch-mode__rail',
    'box-border block h-4 rounded-lg bg-dads-blue-100 border-2 border-solid',
    'border-dads-blue-900',
    '[@media(hover:hover)]:[.dads-switch-mode:hover_&]:border-dads-blue-1100',
    '[.dads-switch-mode:has(:disabled,[aria-disabled=true])_&]:border-dads-gray-300',
    '[.dads-switch-mode:has(:disabled,[aria-disabled=true])_&]:bg-dads-gray-50',
    'forced-colors:border-[ButtonText]',
    'forced-colors:[.dads-switch-mode:hover_&]:border-[ButtonText]',
  ].join(' '),
  switchModeThumb: [
    'dads-switch-mode__thumb',
    'absolute [inset:-100%_auto_-100%_0] mt-auto mb-auto box-content size-6 rounded-full',
    'border-2 border-solid border-dads-white bg-dads-blue-900',
    '[.dads-switch-mode:has(:last-of-type[aria-checked=true])_&]:left-8',
    '[@media(hover:hover)]:[.dads-switch-mode:hover_&]:bg-dads-blue-1100',
    '[.dads-switch-mode:has(:disabled,[aria-disabled=true])_&]:bg-dads-gray-300',
    'forced-colors:bg-[ButtonText] forced-colors:border-[Canvas]',
    'forced-colors:[.dads-switch-mode:hover_&]:bg-[ButtonText]',
    'forced-colors:[.dads-switch-mode:hover_&]:border-[Canvas]',
    'forced-colors:[.dads-switch-mode:has(:disabled)_&]:bg-[GrayText]',
    'forced-colors:[.dads-switch-mode:has([aria-disabled=true])_&]:bg-[GrayText]',
  ].join(' '),
};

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
