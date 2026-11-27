'use client';

import { cn } from 'cn';
import type { ComponentProps } from 'react';
import { Field } from './field-parts';
import type { FieldSize, FieldText } from './field-parts';
import './dads-theme.css';

const styles = {
  root: [
    'dads-input-text',
    'block text-dads-gray-800 font-normal text-base leading-[1.7]',
    'font-dads tracking-[0.02em]',
  ].join(' '),
  input: [
    'dads-input-text__input',
    'box-border max-w-full border border-solid border-dads-gray-600',
    'bg-dads-white py-3 px-4 rounded-lg text-dads-gray-900',
    '[font-family:inherit] [font-size:inherit] [font-weight:inherit] leading-none [font-style:inherit]',
    'tracking-[normal]',
    'data-[size=sm]:h-10',
    'data-[size=md]:h-12',
    'data-[size=lg]:h-14',
    '[&:read-only:not(:disabled)]:border-dashed',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    '[@media(hover:hover)]:[&:not(:read-only):hover]:border-dads-black',
    '[&:is(:user-invalid,[aria-invalid=true])]:border-dads-error-1',
    '[@media(hover:hover)]:[&:is(:user-invalid,[aria-invalid=true]):hover]:border-dads-red-1000',
    '[&:is(:disabled,[aria-disabled=true])]:border-dads-gray-300',
    '[&:is(:disabled,[aria-disabled=true])]:bg-dads-gray-50',
    '[&:is(:disabled,[aria-disabled=true])]:text-dads-gray-420',
    '[&:is(:disabled,[aria-disabled=true]):hover]:border-dads-gray-300',
    '[&:is(:disabled,[aria-disabled=true]):hover]:bg-dads-gray-50',
    '[&:is(:disabled,[aria-disabled=true]):hover]:text-dads-gray-420',
    'forced-colors:aria-disabled:border-[GrayText] forced-colors:aria-disabled:text-[GrayText]',
    'forced-colors:aria-disabled:hover:border-[GrayText] forced-colors:aria-disabled:hover:text-[GrayText]',
  ].join(' '),
};

export type InputTextProps = Omit<ComponentProps<'input'>, 'type' | 'placeholder' | 'children' | 'aria-disabled'> & FieldText & {
  type?: 'text' | 'email' | 'tel' | 'url' | 'password';
  blockSize?: FieldSize;
};

export function InputText({ label, supportText, errorText, className, blockSize = 'lg', type = 'text', ...input }: InputTextProps) {
  return (
    <Field label={label} supportText={supportText} errorText={errorText} id={input.id} required={input.required} disabled={input.disabled} readOnly={input.readOnly}
      aria-describedby={input['aria-describedby']} aria-invalid={input['aria-invalid']}>
      {(control) => <span className={styles.root}>
        <input {...input} {...control} className={cn(styles.input, className)} type={type} data-size={blockSize} />
      </span>}
    </Field>
  );
}
