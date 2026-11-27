'use client';

import { cn } from 'cn';
import { useId } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import './dads-theme.css';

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
    <details {...props} className={cn('dads-accordion border-b border-dads-gray-420', className)}>
      <summary
        id={summaryId}
        className="dads-accordion__summary group/summary relative block cursor-default py-2 pr-2 pl-8 font-dads text-base/[1.7] font-normal tracking-[0.02em] text-dads-gray-800 marker:content-none hover:not-focus-visible:bg-dads-gray-50 focus-visible:rounded-sm focus-visible:bg-dads-yellow-300 md:py-4 md:pr-4 md:pl-13 md:text-lg/[1.6] [&::-webkit-details-marker]:hidden"
      >
        <Heading className="m-0 [font:inherit]">
          <span
            aria-hidden="true"
            className="dads-accordion__icon absolute top-2 left-0.5 inline-flex size-5 translate-y-[calc(0.5lh-50%)] items-center justify-center rounded-full border border-current bg-dads-white text-dads-key-1000 in-[details[open]>summary]:rotate-180 group-hover/summary:outline-2 md:top-3.5 md:left-1.5 md:size-8"
          >
            <svg
              className="dads-accordion__icon-svg pointer-events-none mt-0.5 size-4 md:size-6"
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
      <div className="dads-accordion__content py-4 pr-2 pl-8 md:py-6 md:pr-4 md:pl-13">
        {children}
        {backLinkLabel && (
          <a
            className="dads-accordion__back-link flex w-fit items-start gap-1.5 text-dads-blue-1000 underline decoration-1 underline-offset-3 [text-spacing-trim:trim-start] hover:text-dads-blue-900 hover:decoration-3 focus-visible:rounded-sm focus-visible:bg-dads-yellow-300 active:text-dads-orange-800 active:decoration-1"
            href={`#${summaryId}`}
          >
            <svg
              className="dads-accordion__back-link-icon mt-[calc((1lh-1.5rem)/2)] shrink-0"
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
