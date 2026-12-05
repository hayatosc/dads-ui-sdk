'use client';

import { cn } from '@dads-ui/styles/dads-cn';
import { useId, type ReactNode } from 'react';
import { styles } from '@dads-ui/styles/breadcrumb';
import '@dads-ui/styles/theme.css';

export interface BreadcrumbProps {
  ancestors: readonly { href: string; label: ReactNode }[];
  current: ReactNode;
  label?: string;
  showLabel?: boolean;
  className?: string;
}

export function Breadcrumb({
  ancestors,
  current,
  label = '現在位置',
  showLabel = false,
  className = '',
}: BreadcrumbProps) {
  const labelId = useId();
  return (
    <nav aria-labelledby={labelId} className={cn(styles.root, className)}>
      <span id={labelId} className={showLabel ? styles.label : styles.hiddenLabel}>
        {label}
      </span>
      <ol role="list" className={styles.list}>
        {ancestors.map(({ href, label: text }) => (
          <li key={href} className={styles.item}>
            <a className={styles.link} href={href}>
              {text}
            </a>
            <span aria-hidden="true" className={styles.separator}>
              <svg className={styles.separatorIcon} width="12" height="12" viewBox="0 0 12 12">
                <path d="M4.5 11L4 10.5L8 6.5L4 2.5L4.5 2L9 6.5L4.5 11Z" fill="currentColor" />
              </svg>
            </span>
          </li>
        ))}
        <li className={styles.item} aria-current="page">
          {current}
        </li>
      </ol>
    </nav>
  );
}
