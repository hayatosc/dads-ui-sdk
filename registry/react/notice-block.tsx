'use client';

import { cn } from 'cn';
import { useId } from 'react';
import type { ReactNode } from 'react';
import './dads-theme.css';

const styles = {
  root: 'dads-notice-block box-border border bg-dads-white px-4 py-3 font-dads text-base/[1.7] tracking-[0.02em] text-dads-gray-800 wrap-anywhere',
  header: [
    'dads-notice-block__header',
    'block mt-0 mb-1 mx-0 font-bold text-base leading-[1.7] tracking-[0.02em]',
    '[&>.dads-chip-label:first-child]:mr-1',
  ].join(' '),
  body: [
    'dads-notice-block__body',
    '[&>*:first-child]:mt-0!',
    '[&>*:last-child]:mb-0!',
    String.raw`[&_.dads-disclosure\_\_content]:mt-2`,
  ].join(' '),
};

export type NoticeBlockProps = {
  heading?: ReactNode;
  headingAs?: 'div' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  children: ReactNode;
  color?: 'gray' | 'light-blue';
  variant?: 'border-rounded' | 'border-solid' | 'fill-rounded' | 'fill-solid';
  className?: string;
  id?: string;
};

export function NoticeBlock({
  heading,
  headingAs: Heading = 'div',
  children,
  color = 'gray',
  variant = 'border-rounded',
  className = '',
  id,
}: NoticeBlockProps) {
  const headingId = useId();
  const filled = variant.startsWith('fill-');
  const palette =
    color === 'light-blue'
      ? filled
        ? 'border-dads-light-blue-800 bg-dads-light-blue-50'
        : 'border-dads-light-blue-900'
      : filled
        ? 'border-dads-gray-420 bg-dads-gray-50'
        : 'border-dads-gray-536';
  return (
    <div
      role="note"
      id={id}
      aria-labelledby={heading ? headingId : undefined}
      data-style={variant}
      data-color={color}
      className={cn(
        styles.root,
        palette,
        variant.endsWith('-rounded') ? 'rounded-xl' : 'border-l-5 pl-3',
        className,
      )}
    >
      {heading && (
        <Heading className={styles.header} id={headingId}>
          {heading}
        </Heading>
      )}
      <div className={styles.body}>{children}</div>
    </div>
  );
}
