'use client';

import type { ComponentProps, ReactNode } from 'react';
import { FieldChoice, FieldGroup, useFieldGroupAssociation } from './field-parts';
import type { FieldSize } from './field-parts';
import { radioClasses } from '@dads-ui/styles/radio';
import '@dads-ui/styles/theme.css';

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
  const classes = radioClasses(size, invalid, className);
  return (
    <FieldChoice size={size} label={label} classes={classes}>
      <input
        {...input}
        {...association}
        type="radio"
        className={classes.input}
      />
    </FieldChoice>
  );
}
