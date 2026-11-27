'use client';

import { cn } from 'cn';
import type { ComponentProps, ReactNode } from 'react';
import { FieldChoice, FieldGroup, useFieldGroupAssociation } from './field-parts';
import type { FieldSize } from './field-parts';
import './dads-theme.css';

const sizes = {
  sm: {
    gap: 'gap-1',
    box: 'size-6 top-0.75 -mt-0.75 mb-0.75',
    input: 'size-5 border-2 before:size-2.5',
    label: 'text-base/[1.3]',
  },
  md: {
    gap: 'gap-2',
    box: 'size-8 top-1.5 -mt-1.5 mb-1.5',
    input: 'size-6.5 border-2 before:size-3',
    label: 'text-base/[1.3]',
  },
  lg: {
    gap: 'gap-3',
    box: 'size-11 top-2.75 -mt-2.75 mb-2.75',
    input: 'size-9 border-3 before:size-4',
    label: 'text-[1.0625rem]/[1.3]',
  },
};

export { FieldGroup as RadioGroup };

export type RadioProps = Omit<ComponentProps<'input'>, 'children' | 'size' | 'type' | 'aria-disabled'> & {
  label: ReactNode;
  name: string;
  value: string;
  size?: FieldSize;
};

export function Radio({ label, size = 'sm', className, ...input }: RadioProps) {
  const association = useFieldGroupAssociation(input);
  const invalid = String(association['aria-invalid']) === 'true';
  const variant = sizes[size];
  return (
    <FieldChoice
      size={size}
      label={label}
      classes={{
        root: cn('dads-radio flex w-fit items-baseline has-[>span:last-child:not(:empty)]:py-2', variant.gap),
        control: cn(
          'dads-radio__radio relative flex shrink-0 items-center justify-center rounded-full hover:has-[input:enabled:not(:focus):hover]:bg-dads-gray-420',
          variant.box,
        ),
        label: cn(
          'dads-radio__label font-dads font-normal tracking-normal text-dads-gray-800',
          variant.label,
        ),
      }}
    >
      <input
        {...input}
        {...association}
        type="radio"
        className={cn(
          'dads-radio__input relative m-0 box-border appearance-none rounded-[51%] bg-dads-white',
          invalid
            ? 'border-dads-error-1 text-dads-error-1 enabled:hover:border-dads-red-1000 enabled:hover:text-dads-red-1000'
            : 'border-dads-gray-600 text-dads-key-900 enabled:hover:border-dads-black enabled:hover:text-dads-key-1100',
          'checked:border-current enabled:checked:hover:border-current disabled:border-dads-gray-300 disabled:bg-dads-gray-50 disabled:text-dads-gray-300',
          'checked:before:absolute checked:before:inset-0 checked:before:m-auto checked:before:rounded-[51%] checked:before:bg-current',
          'focus:outline-4 focus:outline-offset-2 focus:outline-dads-black focus:ring-2 focus:ring-dads-yellow-300',
          'forced-colors:appearance-auto forced-colors:checked:before:hidden',
          variant.input,
          className,
        )}
      />
    </FieldChoice>
  );
}
