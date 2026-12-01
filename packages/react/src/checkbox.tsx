'use client';

import { isAriaDisabled } from '@dads-ui/core/aria-disabled';
import type { ComponentProps, ReactNode } from 'react';
import { FieldChoice, FieldGroup, useFieldGroupAssociation } from './field-parts';
import type { FieldSize } from './field-parts';
import { checkboxClasses } from '@dads-ui/styles/checkbox';
import '@dads-ui/styles/theme.css';

export { FieldGroup as CheckboxGroup };

export type CheckboxProps = Omit<ComponentProps<'input'>, 'children' | 'size' | 'type'> & {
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
        onClick={(event) => {
          // DADS keeps an aria-disabled choice focusable, so cancel the toggle instead.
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
        ref={(node) => {
          if (node) node.indeterminate = indeterminate;
          if (typeof ref === 'function') return ref(node);
          if (ref) ref.current = node;
        }}
      />
    </FieldChoice>
  );
}
