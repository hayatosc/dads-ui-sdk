'use client';

import { cn } from '@dads-ui/styles/dads-cn';
import { useId } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { ScrollArea, ScrollAreaContent, ScrollAreaViewport } from '@ui-sdk/react/scroll-area';
import { sortIcons, styles, tableClasses } from '@dads-ui/styles/table';
import '@dads-ui/styles/theme.css';

export type TableProps = ComponentProps<'table'> & {
  size?: 'normal' | 'dense';
  striped?: boolean;
  highlightRows?: boolean;
  selectable?: boolean;
  cellBorder?: 'all' | 'bottom';
} & ({ scrollable: true; caption: string } | { scrollable?: false; caption?: ReactNode });

export type TableSortDirection = 'ascending' | 'descending';

export type TableSortHeaderProps = Omit<
  ComponentProps<'th'>,
  'children' | 'scope' | 'aria-sort'
> & {
  label: string;
  direction?: TableSortDirection | undefined;
  onSort: () => void;
  actions?: ReactNode;
};

export function TableSortHeader({
  label,
  direction,
  onSort,
  actions,
  className,
  ...props
}: TableSortHeaderProps) {
  return (
    <th
      {...props}
      data-sort-header=""
      scope="col"
      aria-sort={direction}
      className={cn(styles.sortHeader, className)}
    >
      <div className={styles.sortInner}>
        <div className={styles.sortLabel}>
          <button type="button" className={styles.sortButton} onClick={onSort}>
            {label}
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="currentColor"
              className={styles.sortIcon}
            >
              <path d={sortIcons[direction ?? 'none']} />
            </svg>
          </button>
        </div>
        {actions && <div className={styles.headerAction}>{actions}</div>}
      </div>
    </th>
  );
}

export function Table({
  caption,
  scrollable,
  size = 'normal',
  striped,
  highlightRows,
  selectable,
  cellBorder,
  className = '',
  ...props
}: TableProps) {
  const captionId = useId();
  // `cond && node` passes false, which React renders as nothing.
  const captioned = caption != null && typeof caption !== 'boolean';
  const Root = captioned ? 'figure' : 'div';
  const table = (
    <table
      className={tableClasses(size === 'dense', !!striped, !!highlightRows, className)}
      aria-labelledby={captioned ? captionId : undefined}
      data-cell-border={cellBorder === 'all' ? '' : cellBorder}
      data-selectable={selectable ? '' : undefined}
      {...props}
    />
  );
  return (
    <Root
      className={styles.root}
      data-size={size}
      data-row-stripe={striped ? '' : undefined}
      data-row-hover-highlight={highlightRows ? '' : undefined}
    >
      {captioned && (
        <figcaption className={styles.caption} id={captionId}>
          {caption}
        </figcaption>
      )}
      {scrollable ? (
        <ScrollArea className={styles.scroll}>
          <ScrollAreaViewport className={styles.viewport} role="region" aria-labelledby={captionId}>
            <ScrollAreaContent>{table}</ScrollAreaContent>
          </ScrollAreaViewport>
        </ScrollArea>
      ) : (
        table
      )}
    </Root>
  );
}
