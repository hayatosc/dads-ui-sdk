'use client';

import type { ComponentProps, ReactNode } from 'react';
import { FieldChoice, FieldGroup, useFieldGroupAssociation } from './field-parts';
import type { FieldSize } from './field-parts';
import { checkboxClasses } from '@dads-ui/styles/checkbox';
import '@dads-ui/styles/theme.css';

export { FieldGroup as CheckboxGroup };

export type CheckboxProps = Omit<
  ComponentProps<'input'>,
  'children' | 'size' | 'type' | 'aria-disabled'
> & {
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
  const classes = checkboxClasses(size, invalid, className);
  return (
    <FieldChoice size={size} label={label} classes={classes}>
      <input
        {...input}
        {...association}
        type="checkbox"
        className={classes.input}
        ref={(node) => {
          if (node) node.indeterminate = indeterminate;
          if (typeof ref === 'function') return ref(node);
          if (ref) ref.current = node;
        }}
      />
    </FieldChoice>
  );
}
