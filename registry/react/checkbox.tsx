'use client';

import { cn } from 'cn';
import type { ComponentProps, ReactNode } from 'react';
import { FieldChoice, FieldGroup, useFieldGroupAssociation } from './field-parts';
import type { FieldSize } from './field-parts';
import './dads-theme.css';

const sizes = {
  sm: { gap: 'gap-1', box: 'size-6 top-0.75 -mt-0.75 mb-0.75', input: 'border-2', label: 'text-base/[1.3]' },
  md: {
    gap: 'gap-2',
    box: 'size-8 top-1.5 -mt-1.5 mb-1.5',
    input: 'border-2 before:scale-[calc(20/14)]',
    label: 'text-base/[1.3]',
  },
  lg: {
    gap: 'gap-2',
    box: 'size-11 top-2.5 -mt-2.5 mb-2.5',
    input: 'border-3 before:scale-[calc(27/14)]',
    label: 'text-[1.0625rem]/[1.3]',
  },
};

export { FieldGroup as CheckboxGroup };

export type CheckboxProps = Omit<ComponentProps<'input'>, 'children' | 'size' | 'type' | 'aria-disabled'> & {
  label: ReactNode;
  size?: FieldSize;
  indeterminate?: boolean;
};

export function Checkbox({
  label,
  size = 'sm',
  indeterminate = false,
  className,
  ref,
  ...input
}: CheckboxProps) {
  const association = useFieldGroupAssociation(input);
  const invalid = String(association['aria-invalid']) === 'true';
  const variant = sizes[size];
  return (
    <FieldChoice
      size={size}
      label={label}
      classes={{
        root: cn(
          'dads-checkbox flex w-fit items-baseline has-[>span:last-child:not(:empty)]:py-2',
          variant.gap,
        ),
        control: cn(
          'dads-checkbox__checkbox relative flex shrink-0 items-center justify-center rounded-[12.5%] hover:has-[input:enabled:not(:focus):hover]:bg-dads-gray-420',
          variant.box,
        ),
        label: cn(
          'dads-checkbox__label font-dads font-normal tracking-normal text-dads-gray-800',
          variant.label,
        ),
      }}
    >
      <input
        {...input}
        {...association}
        type="checkbox"
        className={cn(
          'dads-checkbox__input m-0 box-border size-3/4 appearance-none rounded-[calc(100%/9)] bg-dads-white bg-clip-padding',
          invalid
            ? 'border-dads-error-1 text-dads-error-1 enabled:hover:border-dads-red-1000 enabled:hover:text-dads-red-1000'
            : 'border-dads-gray-600 text-dads-key-900 enabled:hover:border-dads-black enabled:hover:text-dads-key-1100',
          'checked:border-current checked:bg-current indeterminate:border-current indeterminate:bg-current enabled:checked:hover:border-current enabled:indeterminate:hover:border-current',
          'disabled:border-dads-gray-300 disabled:bg-dads-gray-50 disabled:text-dads-gray-300 disabled:checked:bg-current disabled:indeterminate:bg-current',
          'focus:outline-4 focus:outline-offset-2 focus:outline-dads-black focus:ring-2 focus:ring-dads-yellow-300',
          'before:hidden before:size-3.5 before:origin-top-left before:bg-dads-white checked:before:block indeterminate:before:block',
          "checked:before:[clip-path:path('M5.6,11.2L12.65,4.15L11.25,2.75L5.6,8.4L2.75,5.55L1.35,6.95L5.6,11.2Z')] indeterminate:before:[clip-path:path('M2,6h10v2H2Z')]",
          'forced-colors:appearance-auto forced-colors:checked:before:hidden forced-colors:indeterminate:before:hidden',
          variant.input,
          className,
        )}
        ref={(node) => {
          if (node) node.indeterminate = indeterminate;
          if (typeof ref === 'function') return ref(node);
          if (ref) ref.current = node;
        }}
      />
    </FieldChoice>
  );
}
