'use client';

import { cn } from 'cn';
import { useRef } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import './dads-theme.css';

const styles = {
  root: [
    'dads-table-control',
    'grid grid-cols-[minmax(0,1fr)] gap-4 text-dads-gray-900',
    'font-dads leading-normal',
  ].join(' '),
  bar: 'dads-table-control__bar flex items-center flex-wrap gap-3 min-w-0',
  trailing: 'dads-table-control__trailing flex items-center flex-wrap gap-3 min-w-0 ms-auto',
  search: 'dads-table-control__search flex items-center flex-wrap gap-3 min-w-0',
  sizes: 'dads-table-control__sizes flex items-center flex-wrap gap-3 min-w-0 m-0 p-0 border-0',
  pagination: [
    'dads-table-control__pagination',
    'flex items-center flex-wrap gap-4 min-w-0',
    '[&_span]:min-w-15 [&_span]:text-center',
    '[&_button]:grid [&_button]:place-items-center [&_button]:w-11 [&_button]:h-11 [&_button]:border',
    '[&_button]:border-solid [&_button]:border-current [&_button]:rounded-[50%]',
    '[&_button]:text-dads-key-1000 [&_button]:bg-dads-white [&_button]:cursor-pointer',
    '[&_button:enabled:hover]:[border-width:3px] [&_button:enabled:hover]:bg-dads-key-200',
    '[&_button:disabled]:text-dads-gray-420 [&_button:disabled]:cursor-default',
    'forced-colors:[&_button:disabled]:text-[GrayText]',
  ].join(' '),
  field: [
    'dads-table-control__field',
    'inline-flex items-center gap-2 box-border max-w-full min-h-12 px-3 border border-solid',
    'border-dads-gray-600 rounded-lg bg-dads-white',
    '[&_input]:w-44 [&_input]:min-w-0 [&_input]:[font-family:inherit] [&_input]:[font-size:inherit]',
    '[&_input]:[font-weight:inherit] [&_input]:leading-[inherit] [&_input]:[font-style:inherit] [&_input]:border-0',
    '[&_input]:border-none [&_input]:bg-transparent',
    '[&_input::placeholder]:text-dads-gray-600 [&_input::placeholder]:opacity-100',
    '[&_svg]:flex-none',
    'focus-within:[outline:0.25rem_solid_var(--color-neutral-black)] focus-within:outline-offset-2',
    'focus-within:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    '[&_input:focus-visible]:[outline:none] [&_input:focus-visible]:shadow-none',
  ].join(' '),
  submit: [
    'dads-table-control__submit',
    'min-w-24 min-h-12 border-4 border-double border-transparent rounded-lg py-2 px-4',
    'bg-dads-key-900 text-dads-white [font-family:inherit] [font-size:inherit] font-bold',
    'leading-[inherit] [font-style:inherit] cursor-pointer',
    'hover:bg-dads-key-1000 hover:underline',
  ].join(' '),
  textButton: [
    'dads-table-control__text-button',
    'min-h-11 border-0 bg-transparent p-1 text-dads-key-1000 underline',
    'underline-offset-3 [font-family:inherit] [font-size:inherit] [font-weight:inherit]',
    'leading-[inherit] [font-style:inherit] cursor-pointer',
    'hover:bg-dads-key-50',
    `[&[aria-pressed='true']]:text-inherit [&[aria-pressed='true']]:font-bold`,
    `[&[aria-pressed='true']]:no-underline`,
  ].join(' '),
};

export interface TableControlProps extends ComponentPropsWithoutRef<'div'> {
  search?: ReactNode;
  actions?: ReactNode;
  pagination?: ReactNode;
  pageSize?: ReactNode;
}

/** Place the data table in children; each surrounding group is optional. */
export function TableControl({ search, actions, pagination, pageSize, children, className = '', ...props }: TableControlProps) {
  return (
    <div {...props} className={cn(styles.root, className)}>
      {(search || actions) && <div className={styles.bar}>{search}
        {actions && <div className={styles.trailing}>{actions}</div>}
      </div>}
      {children}
      {(pagination || pageSize) && <div className={styles.bar}>{pagination}
        {pageSize && <div className={styles.trailing}>{pageSize}</div>}
      </div>}
    </div>
  );
}

export interface TableControlSearchProps {
  label: string;
  resultCount: number;
  onSearch: (query: string) => void;
  className?: string;
}

export function TableControlSearch({ label, resultCount, onSearch, className = '' }: TableControlSearchProps) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <form role="search" aria-label={label} className={cn(styles.search, className)}
      onSubmit={(event) => { event.preventDefault(); onSearch(input.current?.value.trim() ?? ''); }}
      onReset={() => onSearch('')}>
      <label className={styles.field}>
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m21 20.5-6-6a7.4 7.4 0 0 0 1.9-5A7.4 7.4 0 0 0 9.5 2 7.5 7.5 0 1 0 14 15.5l6 6 1-1ZM3.5 9.5a6 6 0 0 1 6-6 6 6 0 0 1 6 6 6 6 0 0 1-6 6 6 6 0 0 1-6-6Z" fill="currentColor" />
        </svg>
        <span className="sr-only">{label}</span>
        <input type="search" ref={input} name="q" placeholder="キーワード" />
      </label>
      <button type="submit" className={styles.submit}>検索</button>
      <span role="status">{resultCount} 件</span>
      <button type="reset" className={styles.textButton}>リセット</button>
    </form>
  );
}

export interface TableControlPaginationProps {
  /** Pages are numbered from one; pageCount may be zero for an empty result. */
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  label?: string;
}

export function TableControlPagination({ page, pageCount, onPageChange, label = '一覧のページ' }: TableControlPaginationProps) {
  return (
    <nav aria-label={label} className={styles.pagination}>
      <button type="button" aria-label="前のページ" disabled={page <= 1 || pageCount === 0} onClick={() => onPageChange(page - 1)}>
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="m7.9 12 8-8-1.4-1.4L5.1 12l9.4 9.4 1.4-1.4z" fill="currentColor" /></svg>
      </button>
      <span aria-live="polite" aria-atomic="true">{pageCount === 0 ? 0 : page} / {pageCount}</span>
      <button type="button" aria-label="次のページ" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 2.6 7.6 4l8 8-8 8L9 21.4l9.4-9.4z" fill="currentColor" /></svg>
      </button>
    </nav>
  );
}

export interface TableControlPageSizeProps {
  options: readonly number[];
  value: number;
  onValueChange: (value: number) => void;
}

export function TableControlPageSize({ options, value, onValueChange }: TableControlPageSizeProps) {
  return <fieldset className={styles.sizes}>
    <legend className="sr-only">1ページあたりの表示件数</legend>
    <span aria-hidden="true">表示件数</span>
    {options.map((size) => <button key={size} type="button" className={styles.textButton}
      aria-pressed={value === size} onClick={() => onValueChange(size)}>{size}件</button>)}
  </fieldset>;
}
