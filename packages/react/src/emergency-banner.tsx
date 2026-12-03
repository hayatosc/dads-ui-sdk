'use client';

import { cn } from '@dads-ui/styles/dads-cn';
import { useId } from 'react';
import type { ReactNode } from 'react';
import { styles } from '@dads-ui/styles/emergency-banner';
import '@dads-ui/styles/theme.css';

export type EmergencyBannerProps = {
  heading: string;
  headingAs?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  timestamp?: { dateTime: string; label: string };
  children?: ReactNode;
  action?: { href: string; label: string; newTab?: boolean };
  className?: string;
};

export function EmergencyBanner({
  heading,
  headingAs: Heading = 'h2',
  timestamp,
  children,
  action,
  className = '',
}: EmergencyBannerProps) {
  const headingId = useId();
  return (
    <article className={cn(styles.root, className)} aria-labelledby={headingId}>
      <header className={styles.header}>
        <Heading id={headingId} className={styles.heading}>
          【緊急】{heading}
        </Heading>
        {timestamp && (
          <time className={styles.timestamp} dateTime={timestamp.dateTime}>
            {timestamp.label}
          </time>
        )}
      </header>
      {children && <div className={styles.body}>{children}</div>}
      {action && (
        <div className={styles.action}>
          <a
            className={styles.button}
            href={action.href}
            target={action.newTab ? '_blank' : undefined}
            rel={action.newTab ? 'noopener' : undefined}
          >
            {action.label}
            {action.newTab && (
              <>
                {' '}
                <span className={styles.buttonIcon}>
                  <svg
                    className={styles.buttonIconGlyph}
                    viewBox="0 0 48 48"
                    role="img"
                    aria-label="新規タブで開きます"
                  >
                    <path
                      d="M22 6V9H9V39H39V26H42V42H6V6H22ZM42 6V20H39V11.2L21 29L19 27L36.8 9H28V6H42Z"
                      fill="currentColor"
                    />
                  </svg>
                </span>
              </>
            )}
          </a>
        </div>
      )}
    </article>
  );
}
