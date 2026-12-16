'use client';

import { cn } from '@dads-ui/styles/dads-cn';
import { Pagination, PaginationNext, PaginationPrevious } from '@ui-sdk/react/pagination';
import { formatPageNumber, pageNavigationLabels } from '@dads-ui/core/page-navigation.model';
import { styles } from '@dads-ui/styles/page-navigation';
import '@dads-ui/styles/theme.css';

export type PageNavigationProps = {
  label: string;
  /** One-based page number. */
  page: number;
  pageCount: number;
  previousLabel?: string;
  nextLabel?: string;
  variant?: 'text' | 'outline' | 'arrow';
  className?: string;
} & (
  | { getHref: (page: number) => string; onPageChange?: never }
  | { getHref?: never; onPageChange: (page: number) => void }
);

export function PageNavigation({
  label,
  page,
  pageCount,
  previousLabel = pageNavigationLabels.previous,
  nextLabel = pageNavigationLabels.next,
  variant = 'text',
  className = '',
  ...action
}: PageNavigationProps) {
  if (pageCount <= 1) return null;
  // The SDK clamps navigation to the range, so the counter must show the same page.
  const current = Math.min(Math.max(page, 1), pageCount);
  const renderControl = (direction: 'prev' | 'next') => {
    const previous = direction === 'prev';
    const Control = previous ? PaginationPrevious : PaginationNext;
    const icon = (
      <svg
        className={styles.buttonIcon}
        width="24"
        height="24"
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill="currentColor"
      >
        <path
          d={
            previous
              ? 'm7.9 12 8-8-1.4-1.4L5.1 12l9.4 9.4 1.4-1.4z'
              : 'M9 2.6 7.6 4l8 8-8 8L9 21.4l9.4-9.4z'
          }
        />
      </svg>
    );
    return (
      <Control
        className={variant === 'arrow' ? styles.arrowButton : styles.button}
        data-size={variant === 'text' ? 'md' : 'lg'}
        data-type={variant}
        data-control={direction}
        aria-label={previous ? previousLabel : nextLabel}
      >
        {previous && icon}
        {variant !== 'arrow' && <span>{previous ? previousLabel : nextLabel}</span>}
        {!previous && icon}
      </Control>
    );
  };
  return (
    <Pagination
      {...action}
      aria-label={label}
      pageCount={pageCount}
      page={current}
      className={cn(styles.root, className)}
    >
      {current > 1 && renderControl('prev')}
      <span className={styles.counter} aria-live="polite" aria-atomic="true">
        {formatPageNumber(current)} / {formatPageNumber(pageCount)}
      </span>
      {current < pageCount && renderControl('next')}
    </Pagination>
  );
}
