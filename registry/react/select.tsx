'use client';

import { cn } from 'cn';
import type { ComponentProps } from 'react';
import { Field, FieldChevron } from './field-parts';
import type { FieldSize, FieldText } from './field-parts';
import './dads-theme.css';

export const selectStyles = {
  root: [
    'dads-select',
    'block text-dads-gray-800 font-normal text-base leading-[1.7]',
    'font-dads tracking-[0.02em]',
  ].join(' '),
  control: 'dads-select__control relative block w-fit max-w-full',
  select: [
    'dads-select__select',
    'inline-block max-w-full align-baseline box-border rounded-lg border border-solid',
    'border-dads-gray-600 bg-dads-white pr-10 pl-4 text-inherit',
    '[font-family:inherit] [font-size:inherit] [font-weight:inherit] leading-none [font-style:inherit]',
    'tracking-[inherit] appearance-none',
    'data-[size=sm]:h-10',
    'data-[size=md]:h-12',
    'data-[size=lg]:h-14',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    'hover:border-dads-black',
    '[&:is(:user-invalid,[aria-invalid=true])]:border-dads-error-1',
    '[@media(hover:hover)]:[&:is(:user-invalid,[aria-invalid=true]):hover]:border-dads-red-1000',
    '[&:is(:disabled,[aria-disabled=true])]:border [&:is(:disabled,[aria-disabled=true])]:border-solid',
    '[&:is(:disabled,[aria-disabled=true])]:border-dads-gray-300',
    '[&:is(:disabled,[aria-disabled=true])]:bg-dads-gray-50',
    '[&:is(:disabled,[aria-disabled=true])]:text-dads-gray-420',
    '[&:is(:disabled,[aria-disabled=true]):hover]:border [&:is(:disabled,[aria-disabled=true]):hover]:border-solid',
    '[&:is(:disabled,[aria-disabled=true]):hover]:border-dads-gray-300',
    '[&:is(:disabled,[aria-disabled=true]):hover]:bg-dads-gray-50',
    '[&:is(:disabled,[aria-disabled=true]):hover]:text-dads-gray-420',
    'forced-colors:text-[ButtonText] forced-colors:border-[ButtonText]',
    'forced-colors:aria-disabled:border-[GrayText] forced-colors:aria-disabled:text-[GrayText]',
    'forced-colors:aria-disabled:hover:border-[GrayText] forced-colors:aria-disabled:hover:text-[GrayText]',
  ].join(' '),
  chevron: [
    'dads-select__chevron',
    'pointer-events-none absolute top-0 right-4 bottom-0 mt-auto mb-auto size-4',
    String.raw`[.dads-select\_\_select:disabled+&]:text-dads-gray-420`,
    'forced-colors:text-[ButtonText]',
    String.raw`forced-colors:[.dads-select\_\_select:disabled+&]:text-[GrayText]`,
  ].join(' '),
};

export type SelectProps = Omit<ComponentProps<'select'>, 'multiple' | 'size' | 'aria-disabled'> & FieldText & { blockSize?: FieldSize };

export function Select({ label, supportText, errorText, className, blockSize = 'lg', children, ...select }: SelectProps) {
  return (
    <Field label={label} supportText={supportText} errorText={errorText} id={select.id} required={select.required} disabled={select.disabled}
      aria-describedby={select['aria-describedby']} aria-invalid={select['aria-invalid']}>
      {(control) => <span className={selectStyles.root}><span className={selectStyles.control}>
        <select {...select} {...control} className={cn(selectStyles.select, className)} data-size={blockSize}>{children}</select>
        <FieldChevron className={selectStyles.chevron} />
      </span></span>}
    </Field>
  );
}
