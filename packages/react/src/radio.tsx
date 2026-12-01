'use client';

import { isAriaDisabled } from '@dads-ui/core/aria-disabled';
import type { ComponentProps, ReactNode } from 'react';
import { FieldChoice, FieldGroup, useFieldGroupAssociation } from './field-parts';
import type { FieldSize } from './field-parts';
import { radioClasses } from '@dads-ui/styles/radio';
import '@dads-ui/styles/theme.css';

export { FieldGroup as RadioGroup };

export type RadioProps = Omit<ComponentProps<'input'>, 'children' | 'size' | 'type'> & {
  label: ReactNode;
  name: string;
  value: string;
  size?: FieldSize;
};

export function Radio({ label, size = 'sm', className, ...input }: RadioProps) {
  const association = useFieldGroupAssociation(input);
  const invalid = String(association['aria-invalid']) === 'true';
  const classes = radioClasses(size, invalid, className);
  return (
    <FieldChoice size={size} label={label} classes={classes}>
      <input
        {...input}
        {...association}
        type="radio"
        className={classes.input}
        onClick={(event) => {
          // DADS keeps an aria-disabled choice focusable, so cancel the selection instead.
          if (isAriaDisabled(input['aria-disabled'])) {
            event.preventDefault();
            event.stopPropagation();
          } else input.onClick?.(event);
        }}
        onChange={(event) => {
          // React derives change from the canceled click, so withhold it from the owner too.
          if (input['aria-disabled'] !== true && input['aria-disabled'] !== 'true') {
            input.onChange?.(event);
          }
        }}
      />
    </FieldChoice>
  );
}
