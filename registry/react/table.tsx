'use client';

import { cn } from 'cn';
import { useId } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { ScrollArea, ScrollAreaContent, ScrollAreaViewport } from '@ui-sdk/react/scroll-area';
import './dads-theme.css';

const styles = {
  root: 'dads-table m-0 flex flex-col items-start gap-y-4 font-dads text-dads-gray-800 text-base/[1.7] tracking-[0.02em] data-[size=dense]:leading-[1.3] [&_[data-width=full]]:w-full [&_[data-layout=fixed]]:table-fixed',
  caption: 'dads-table__caption font-bold text-[1.0625rem]',
  table: [
    'dads-table__table border-collapse [&_:is(th,td)]:px-4 [&_:is(th,td)]:text-left [&_:is(th,td)]:align-baseline [&_th]:font-bold',
    '[&_th[scope]]:bg-dads-gray-100 [&_th[scope]]:text-dads-gray-900 [&_th[scope]]:border-dads-gray-500',
    '[&_tr:last-child>th:is([scope=col],[scope=colgroup])]:border-b [&_tr:last-child>th:is([scope=col],[scope=colgroup])]:border-b-dads-black',
    '[&_th:is([scope=row],[scope=rowgroup]):last-of-type]:border-r [&_th:is([scope=row],[scope=rowgroup]):last-of-type]:border-r-dads-black',
    "[&:is([data-cell-border=''])_:where(td,th)]:border [&_[data-cell-border='']_:where(td,th)]:border",
    '[&[data-cell-border~=bottom]_:where(td,th)]:border-b [&_[data-cell-border~=bottom]_:where(td,th)]:border-b',
    '[&[data-cell-border~=top]_:where(td,th)]:border-t [&_[data-cell-border~=top]_:where(td,th)]:border-t',
    '[&[data-cell-border~=right]_:where(td,th)]:border-r [&_[data-cell-border~=right]_:where(td,th)]:border-r',
    '[&[data-cell-border~=left]_:where(td,th)]:border-l [&_[data-cell-border~=left]_:where(td,th)]:border-l',
  ].join(' '),
  scroll: [
    'dads-table__scroll',
    'relative w-full min-w-0',
    `[&[data-overflow-x]:not([data-at-x-start])::before]:content-['']`,
    '[&[data-overflow-x]:not([data-at-x-start])::before]:absolute',
    '[&[data-overflow-x]:not([data-at-x-start])::before]:z-1',
    '[&[data-overflow-x]:not([data-at-x-start])::before]:[inset-block:0]',
    '[&[data-overflow-x]:not([data-at-x-start])::before]:w-6',
    '[&[data-overflow-x]:not([data-at-x-start])::before]:pointer-events-none',
    `[&[data-overflow-x]:not([data-at-x-end])::after]:content-['']`,
    '[&[data-overflow-x]:not([data-at-x-end])::after]:absolute',
    '[&[data-overflow-x]:not([data-at-x-end])::after]:z-1',
    '[&[data-overflow-x]:not([data-at-x-end])::after]:[inset-block:0]',
    '[&[data-overflow-x]:not([data-at-x-end])::after]:w-6',
    '[&[data-overflow-x]:not([data-at-x-end])::after]:pointer-events-none',
    'before:left-0 before:[background:linear-gradient(to_right,var(--color-neutral-opacity-gray-400),transparent)]',
    'after:right-0 after:[background:linear-gradient(to_left,var(--color-neutral-opacity-gray-400),transparent)]',
  ].join(' '),
  viewport: [
    'dads-table__viewport',
    'w-full overflow-x-auto',
    'focus-visible:[outline:4px_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:[box-shadow:0_0_0_2px_var(--color-primitive-yellow-300)]',
  ].join(' '),
};

export type TableProps = ComponentProps<'table'> & {
  size?: 'normal' | 'dense';
  striped?: boolean;
  highlightRows?: boolean;
  cellBorder?: 'all' | 'bottom';
} & ({ scrollable: true; caption: string } | { scrollable?: false; caption?: ReactNode });

export function Table({ caption, scrollable, size = 'normal', striped, highlightRows, cellBorder, className = '', ...props }: TableProps) {
  const captionId = useId();
  const Root = caption == null ? 'div' : 'figure';
  const table = <table className={cn(styles.table, size === 'dense' ? '[&_:is(td,th)]:py-3' : '[&_:is(td,th)]:py-5', striped || highlightRows ? '[&_:where(td,th)]:border-dads-gray-500' : '[&_:where(td,th)]:border-dads-gray-420', striped && '[&_tr:nth-child(even)]:bg-dads-gray-50', highlightRows && 'hover:[&_tr:hover]:bg-dads-key-50', className)} aria-labelledby={caption == null ? undefined : captionId} data-cell-border={cellBorder === 'all' ? '' : cellBorder} {...props} />;
  return (
    <Root className={styles.root} data-size={size} data-row-stripe={striped ? '' : undefined} data-row-hover-highlight={highlightRows ? '' : undefined}>
      {caption != null && <figcaption className={styles.caption} id={captionId}>{caption}</figcaption>}
      {scrollable ? (
        <ScrollArea className={styles.scroll}>
          <ScrollAreaViewport className={styles.viewport} role="region" aria-labelledby={captionId} tabIndex={0}>
            <ScrollAreaContent>{table}</ScrollAreaContent>
          </ScrollAreaViewport>
        </ScrollArea>
      ) : table}
    </Root>
  );
}
