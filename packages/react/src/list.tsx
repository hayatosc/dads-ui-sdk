import type { ComponentProps } from 'react';
import { listClasses, listDefaults, type spacingClasses } from '@dads-ui/styles/list';
import '@dads-ui/styles/theme.css';

export type ListProps = ComponentProps<'ul'> & {
  spacing?: keyof typeof spacingClasses;
  marker?: 'number';
};

// For fixed, copyable numbers place a span first in each item (or its link).
export function List({ spacing = listDefaults.spacing, marker, className, ...props }: ListProps) {
  return (
    <ul
      className={listClasses(spacing, !!marker, className)}
      data-spacing={spacing}
      data-marker={marker}
      role={marker ? 'list' : undefined}
      {...props}
    />
  );
}
