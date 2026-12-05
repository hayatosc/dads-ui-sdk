'use client';

import { isAriaDisabled } from '@dads-ui/core/aria-disabled';
import { cn } from '@dads-ui/styles/dads-cn';
import type { ComponentProps } from 'react';
import { Field, FieldChevron } from '../field-parts';
import type { FieldSize, FieldText } from '../field-parts';
import { selectStyles } from '@dads-ui/styles/select';
export { selectStyles } from '@dads-ui/styles/select';
import '@dads-ui/styles/theme.css';

export type SelectProps = Omit<ComponentProps<'select'>, 'multiple' | 'size'> &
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
  // DADS keeps an aria-disabled select focusable, so only cancel what would change or open it.
  const inert = isAriaDisabled(select['aria-disabled']);
  return (
    <Field
      label={label}
      supportText={supportText}
      errorText={errorText}
      id={select.id}
      required={select.required}
      disabled={select.disabled || inert}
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
              onKeyDown={(event) => {
                if (inert && event.key !== 'Tab' && event.key !== 'Escape') event.preventDefault();
                select.onKeyDown?.(event);
              }}
              onMouseDown={(event) => {
                if (inert) event.preventDefault();
                select.onMouseDown?.(event);
              }}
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
