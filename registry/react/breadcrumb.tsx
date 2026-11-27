'use client';

import { cn } from 'cn';
import { useId, type ReactNode } from 'react';
import './dads-theme.css';

const styles = {
  root: [
    'dads-breadcrumb',
    'flex gap-x-1 text-dads-gray-800 font-normal text-base leading-[1.7]',
    'font-dads tracking-[0.02em]',
  ].join(' '),
  label: `dads-breadcrumb__label shrink-0 after:content-['：']`,
  list: 'dads-breadcrumb__list m-0 p-0',
  item: 'dads-breadcrumb__item inline wrap-break-word',
  link: [
    'dads-breadcrumb__link',
    '[&:any-link]:text-dads-blue-1000 [&:any-link]:underline',
    '[&:any-link]:decoration-1 [&:any-link]:underline-offset-3',
    'hover:text-dads-blue-900 hover:decoration-3',
    'active:text-dads-orange-800 active:decoration-1',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:rounded-sm focus-visible:bg-dads-yellow-300',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
  ].join(' '),
  separator: `dads-breadcrumb__separator before:content-['_'] after:content-['_']`,
  separatorIcon: [
    'dads-breadcrumb__separator-icon',
    'inline-block mr-0.25 ml-0.25 size-3 [vertical-align:middle]',
    'text-dads-gray-900',
  ].join(' '),
};

export interface BreadcrumbProps {
  ancestors: readonly { href: string; label: ReactNode }[];
  current: ReactNode;
  label?: string;
  showLabel?: boolean;
  className?: string;
}

export function Breadcrumb({ ancestors, current, label = '現在位置', showLabel = false, className = '' }: BreadcrumbProps) {
  const labelId = useId();
  return (
    <nav aria-labelledby={labelId} className={cn(styles.root, className)}>
      <span id={labelId} className={showLabel ? styles.label : 'sr-only'}>{label}</span>
      <ol role="list" className={styles.list}>
        {ancestors.map(({ href, label: text }) => (
          <li key={href} className={styles.item}>
            <a className={styles.link} href={href}>{text}</a>
            <span aria-hidden="true" className={styles.separator}>
              <svg className={styles.separatorIcon} width="12" height="12" viewBox="0 0 12 12">
                <path d="M4.5 11L4 10.5L8 6.5L4 2.5L4.5 2L9 6.5L4.5 11Z" fill="currentColor" />
              </svg>
            </span>
          </li>
        ))}
        <li className={styles.item} aria-current="page">{current}</li>
      </ol>
    </nav>
  );
}
