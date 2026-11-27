'use client';

import { useId } from 'react';
import type { ReactNode } from 'react';
import { styles, noticeClasses, type NoticeVariant } from '@dads-ui/styles/notice-block';
import '@dads-ui/styles/theme.css';

export type NoticeBlockProps = {
  heading?: ReactNode;
  headingAs?: 'div' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  children: ReactNode;
  color?: 'gray' | 'light-blue';
  variant?: NoticeVariant;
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
  return (
    <div
      role="note"
      id={id}
      aria-labelledby={heading ? headingId : undefined}
      data-style={variant}
      data-color={color}
      className={noticeClasses(color, variant, className)}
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
