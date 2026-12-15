'use client';

import { cn } from '@dads-ui/styles/dads-cn';
import { useEffect, useRef } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { tablePaginationStatus } from '@dads-ui/core/table-control.model';
import { searchIconPath } from '@dads-ui/styles/icons';
import { styles, parts } from '@dads-ui/styles/table-control';
import '@dads-ui/styles/theme.css';

export interface TableControlProps extends ComponentPropsWithoutRef<'div'> {
  search?: ReactNode;
  actions?: ReactNode;
  pagination?: ReactNode;
  pageSize?: ReactNode;
}

/** Place the data table in children; each surrounding group is optional. */
export function TableControl({
  search,
  actions,
  pagination,
  pageSize,
  children,
  className = '',
  ...props
}: TableControlProps) {
  return (
    <div {...props} className={cn(styles.root, className)}>
      {(search || actions) && (
        <div className={styles.bar}>
          {search}
          {actions && <div className={styles.trailing}>{actions}</div>}
        </div>
      )}
      {children}
      {(pagination || pageSize) && (
        <div className={styles.bar}>
          {pagination}
          {pageSize && <div className={styles.trailing}>{pageSize}</div>}
        </div>
      )}
    </div>
  );
}

export interface TableControlSearchProps {
  label: string;
  resultCount: number;
  onSearch: (query: string) => void;
  className?: string;
}

export function TableControlSearch({
  label,
  resultCount,
  onSearch,
  className = '',
}: TableControlSearchProps) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <form
      role="search"
      aria-label={label}
      className={cn(styles.search, className)}
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(input.current?.value.trim() ?? '');
      }}
      onReset={() => onSearch('')}
    >
      <label className={styles.field}>
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <path d={searchIconPath} fill="currentColor" />
        </svg>
        <span className={parts.span}>{label}</span>
        <input type="search" ref={input} name="q" placeholder="キーワード" />
      </label>
      <button type="submit" className={styles.submit}>
        検索
      </button>
      <span role="status">{resultCount} 件</span>
      <button type="reset" className={styles.textButton}>
        リセット
      </button>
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

export function TableControlPagination({
  page,
  pageCount,
  onPageChange,
  label = '一覧のページ',
}: TableControlPaginationProps) {
  // A filter can shrink the count below the owner's page; show and report the last page instead.
  const current = pageCount > 0 ? Math.min(page, pageCount) : page;
  useEffect(() => {
    if (pageCount > 0 && page > pageCount) onPageChange(pageCount);
  }, [page, pageCount, onPageChange]);
  return (
    <nav aria-label={label} className={styles.pagination}>
      <button
        type="button"
        aria-label="前のページ"
        disabled={current <= 1 || pageCount === 0}
        onClick={() => onPageChange(current - 1)}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m7.9 12 8-8-1.4-1.4L5.1 12l9.4 9.4 1.4-1.4z" fill="currentColor" />
        </svg>
      </button>
      <span aria-live="polite" aria-atomic="true">
        {tablePaginationStatus(current, pageCount)}
      </span>
      <button
        type="button"
        aria-label="次のページ"
        disabled={current >= pageCount}
        onClick={() => onPageChange(current + 1)}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 2.6 7.6 4l8 8-8 8L9 21.4l9.4-9.4z" fill="currentColor" />
        </svg>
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
  return (
    <fieldset className={styles.sizes}>
      <legend className={parts.span}>1ページあたりの表示件数</legend>
      <span aria-hidden="true">表示件数</span>
      {options.map((size) => (
        <button
          key={size}
          type="button"
          className={styles.textButton}
          aria-pressed={value === size}
          onClick={() => onValueChange(size)}
        >
          {size}件
        </button>
      ))}
    </fieldset>
  );
}
