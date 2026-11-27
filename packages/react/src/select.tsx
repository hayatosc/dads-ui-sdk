'use client';

import { cn } from 'cn';
import type { ComponentProps } from 'react';
import { Field, FieldChevron } from './field-parts';
import type { FieldSize, FieldText } from './field-parts';
import { selectStyles } from '@dads-ui/styles/select';
export { selectStyles } from '@dads-ui/styles/select';
import '@dads-ui/styles/theme.css';

export type SelectProps = Omit<ComponentProps<'select'>, 'multiple' | 'size' | 'aria-disabled'> &
  FieldText & { blockSize?: FieldSize };

export function Select({
  label,
  supportText,
  errorText,
  className,
  blockSize = 'lg',
  children,
  ...select
}: SelectProps) {
  return (
    <Field
      label={label}
      supportText={supportText}
      errorText={errorText}
      id={select.id}
      required={select.required}
      disabled={select.disabled}
      aria-describedby={select['aria-describedby']}
      aria-invalid={select['aria-invalid']}
    >
      {(control) => (
        <span className={selectStyles.root}>
          <span className={selectStyles.control}>
            <select
              {...select}
              {...control}
              className={cn(selectStyles.select, className)}
              data-size={blockSize}
            >
              {children}
            </select>
            <FieldChevron className={selectStyles.chevron} />
          </span>
        </span>
      )}
    </Field>
  );
}
