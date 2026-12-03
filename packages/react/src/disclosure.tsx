'use client';

import { cn } from '@dads-ui/styles/dads-cn';
import { useId } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { styles, parts } from '@dads-ui/styles/disclosure';
import '@dads-ui/styles/theme.css';

export type DisclosureProps = ComponentProps<'details'> & {
  summary: ReactNode;
  backLinkLabel?: string;
};

export function Disclosure({
  summary,
  backLinkLabel,
  children,
  className = '',
  ...props
}: DisclosureProps) {
  const summaryId = useId();
  return (
    <details {...props} className={cn(parts.root, className)}>
      <summary id={summaryId} className={styles.summary}>
        <svg className={styles.icon} width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="currentColor" />
          <circle className={styles.iconCircle} cx="12" cy="12" r="8" fill="currentColor" />
          <path className={styles.iconTriangle} d="M17 10H7L12 15L17 10Z" fill="Canvas" />
        </svg>
        {summary}
      </summary>
      <div className={styles.content}>
        {children}
        {backLinkLabel && (
          <a className={styles.backLink} href={`#${summaryId}`}>
            <svg
              className={styles.backLinkIcon}
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M6 7V14.5C6 16.8 8.2 19 10.5 19C12.8 19 15 16.8 15 14.5V6M10.709 9.7L15 5.414L19.291 9.7"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
            {backLinkLabel}
          </a>
        )}
      </div>
    </details>
  );
}
