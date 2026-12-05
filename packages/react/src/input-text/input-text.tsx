'use client';

import { isAriaDisabled } from '@dads-ui/core/aria-disabled';
import { cn } from '@dads-ui/styles/dads-cn';
import type { ComponentProps } from 'react';
import { Field } from '../field-parts';
import type { FieldSize, FieldText } from '../field-parts';
import { styles } from '@dads-ui/styles/input-text';
import '@dads-ui/styles/theme.css';

export type InputTextProps = Omit<
  ComponentProps<'input'>,
  'type' | 'placeholder' | 'children' | 'maxLength'
> &
  FieldText & {
    type?: 'text' | 'email' | 'tel' | 'url' | 'password';
    blockSize?: FieldSize;
  };

export function InputText({
  label,
  supportText,
  errorText,
  className,
  blockSize = 'lg',
  type = 'text',
  ...input
}: InputTextProps) {
  // DADS keeps an aria-disabled field focusable and read-only rather than natively disabled.
  const inert = isAriaDisabled(input['aria-disabled']);
  return (
    <Field
      label={label}
      supportText={supportText}
      errorText={errorText}
      id={input.id}
      required={input.required}
      disabled={input.disabled || inert}
      readOnly={input.readOnly}
      aria-describedby={input['aria-describedby']}
      aria-invalid={input['aria-invalid']}
    >
      {(control) => (
        <span className={styles.root}>
          <input
            {...input}
            {...control}
            className={cn(styles.input, className)}
            type={type}
            readOnly={inert || input.readOnly}
            data-size={blockSize}
          />
        </span>
      )}
    </Field>
  );
}
