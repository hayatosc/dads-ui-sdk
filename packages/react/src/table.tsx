'use client';

import { useId } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { ScrollArea, ScrollAreaContent, ScrollAreaViewport } from '@ui-sdk/react/scroll-area';
import { styles, tableClasses } from '@dads-ui/styles/table';
import '@dads-ui/styles/theme.css';

export type TableProps = ComponentProps<'table'> & {
  size?: 'normal' | 'dense';
  striped?: boolean;
  highlightRows?: boolean;
  selectable?: boolean;
  cellBorder?: 'all' | 'bottom';
} & ({ scrollable: true; caption: string } | { scrollable?: false; caption?: ReactNode });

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
  const Root = caption == null ? 'div' : 'figure';
  const table = (
    <table
      className={tableClasses(size === 'dense', !!striped, !!highlightRows, className)}
      aria-labelledby={caption == null ? undefined : captionId}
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
      {caption != null && (
        <figcaption className={styles.caption} id={captionId}>
          {caption}
        </figcaption>
      )}
      {scrollable ? (
        <ScrollArea className={styles.scroll}>
          <ScrollAreaViewport
            className={styles.viewport}
            role="region"
            aria-labelledby={captionId}
            tabIndex={0}
          >
            <ScrollAreaContent>{table}</ScrollAreaContent>
          </ScrollAreaViewport>
        </ScrollArea>
      ) : (
        table
      )}
    </Root>
  );
}
