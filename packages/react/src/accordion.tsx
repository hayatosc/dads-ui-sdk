'use client';

import { cn } from 'cn';
import { useId } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { parts } from '@dads-ui/styles/accordion';
import '@dads-ui/styles/theme.css';

export type AccordionProps = ComponentProps<'details'> & {
  summary: ReactNode;
  headingAs?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  backLinkLabel?: string;
};

export function Accordion({
  summary,
  headingAs: Heading = 'h2',
  backLinkLabel,
  children,
  className,
  ...props
}: AccordionProps) {
  const summaryId = useId();
  return (
    <details {...props} className={cn(parts.root, className)}>
      <summary
        id={summaryId}
        className={parts.summary}
      >
        <Heading className={parts.Heading}>
          <span
            aria-hidden="true"
            className={parts.icon}
          >
            <svg
              className={parts.iconSvg}
              width="24"
              height="24"
              viewBox="0 0 24 24"
            >
              <path d="M3.3 7.3L12 16L20.7 7.3" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </span>
          {summary}
        </Heading>
      </summary>
      <div className={parts.content}>
        {children}
        {backLinkLabel && (
          <a
            className={parts.backLink}
            href={`#${summaryId}`}
          >
            <svg
              className={parts.backLinkIcon}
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
