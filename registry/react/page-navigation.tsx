'use client';

import { cn } from 'cn';
import { Pagination, PaginationNext, PaginationPrevious } from '@ui-sdk/react/pagination';
import './dads-theme.css';

const styles = {
  root: [
    'dads-page-navigation',
    'flex items-center gap-4 text-dads-gray-800 font-normal text-base leading-none',
    'font-dads tracking-[0.02em] flex-wrap',
  ].join(' '),
  counter: [
    'dads-page-navigation__counter',
    'min-w-15 text-dads-gray-900 text-base leading-none tracking-[0.02em]',
    'text-center whitespace-nowrap',
  ].join(' '),
  button: [
    'dads-page-navigation__button',
    '[.dads-page-navigation_&[data-type=text][data-control=prev]]:pl-2',
    '[.dads-page-navigation_&[data-type=text][data-control=next]]:pr-2',
    '[.dads-page-navigation_&[data-type=outline][data-control=prev]]:pr-6',
    '[.dads-page-navigation_&[data-type=outline][data-control=next]]:pl-6',
    'inline-flex items-center justify-center gap-1 min-h-12 min-w-24 max-w-full box-border border-0',
    'border-none rounded-lg py-2 px-4 bg-transparent text-dads-key-900 font-bold',
    'underline underline-offset-3 cursor-pointer',
    'data-[type=outline]:min-h-14 data-[type=outline]:min-w-34 data-[type=outline]:py-3',
    'data-[type=outline]:bg-dads-white data-[type=outline]:border data-[type=outline]:border-solid',
    'data-[type=outline]:border-current data-[type=outline]:no-underline',
    'hover:bg-dads-key-50 hover:text-dads-key-1000 hover:[text-decoration:underline_3px]',
    'data-[type=outline]:hover:bg-dads-key-200 data-[type=outline]:hover:underline',
    'active:text-dads-key-1200 active:bg-dads-key-100',
    'data-[type=outline]:active:bg-dads-key-300 data-[type=outline]:active:underline',
    'focus-visible:[outline:4px_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:[box-shadow:0_0_0_2px_var(--color-primitive-yellow-300)]',
    'data-[type=text]:focus-visible:bg-dads-yellow-300',
  ].join(' '),
  arrowButton: [
    'dads-page-navigation__arrow-button',
    'flex items-center justify-center shrink-0 box-border border border-solid border-current rounded-full',
    'bg-dads-white p-0 text-dads-key-1000',
    'data-[size=lg]:w-11 data-[size=lg]:h-11',
    '[&[data-size=lg]_svg]:w-6 [&[data-size=lg]_svg]:h-6',
    '[@media(hover:hover)]:[&:any-link:hover]:[border-width:3px]',
    '[@media(hover:hover)]:[&:any-link:hover]:bg-dads-key-200',
    '[@media(hover:hover)]:[&:enabled:hover]:[border-width:3px]',
    '[@media(hover:hover)]:[&:enabled:hover]:bg-dads-key-200',
    '[&:any-link:active]:bg-dads-key-300 [&:any-link:active]:text-dads-key-1200',
    '[&:enabled:active]:bg-dads-key-300 [&:enabled:active]:text-dads-key-1200',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
  ].join(' '),
  buttonIcon: 'dads-page-navigation__button-icon shrink-0',
};

export type PageNavigationProps = {
  label: string;
  /** One-based page number. */
  page: number;
  pageCount: number;
  previousLabel?: string;
  nextLabel?: string;
  variant?: 'text' | 'outline' | 'arrow';
  className?: string;
} & ({ getHref: (page: number) => string; onPageChange?: never } | { getHref?: never; onPageChange: (page: number) => void });

export function PageNavigation({ label, page, pageCount, previousLabel = '前のページ', nextLabel = '次のページ', variant = 'text', className = '', ...action }: PageNavigationProps) {
  if (pageCount <= 1) return null;
  const renderControl = (direction: 'prev' | 'next') => {
    const previous = direction === 'prev';
    const Control = previous ? PaginationPrevious : PaginationNext;
    const icon = <svg className={styles.buttonIcon} width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d={previous ? 'm7.9 12 8-8-1.4-1.4L5.1 12l9.4 9.4 1.4-1.4z' : 'M9 2.6 7.6 4l8 8-8 8L9 21.4l9.4-9.4z'} />
    </svg>;
    return <Control className={variant === 'arrow' ? styles.arrowButton : styles.button} data-size={variant === 'text' ? 'md' : 'lg'} data-type={variant} data-control={direction} aria-label={previous ? previousLabel : nextLabel}>
      {previous && icon}
      {variant !== 'arrow' && <span>{previous ? previousLabel : nextLabel}</span>}
      {!previous && icon}
    </Control>;
  };
  return (
    <Pagination {...action} aria-label={label} pageCount={pageCount} page={page} className={cn(styles.root, className)}>
      {page > 1 && renderControl('prev')}
      <span className={styles.counter} aria-live="polite" aria-atomic="true">{page.toLocaleString('ja-JP')} / {pageCount.toLocaleString('ja-JP')}</span>
      {page < pageCount && renderControl('next')}
    </Pagination>
  );
}
