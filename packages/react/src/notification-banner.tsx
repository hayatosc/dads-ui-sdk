'use client';

import { useId } from 'react';
import type { CSSProperties, ReactNode, Ref } from 'react';
import {
  notificationDefaults,
  notificationSeverityLabels,
  type NotificationType,
} from '@dads-ui/core/notification-banner.model';
import { bannerClasses, styles } from '@dads-ui/styles/notification-banner';
import type { BannerClasses } from '@dads-ui/styles/notification-banner';
import '@dads-ui/styles/theme.css';

function NotificationIcon({ type, className }: { type: NotificationType; className: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      role="img"
      aria-label={notificationSeverityLabels[type]}
    >
      {type === 'success' ? (
        <>
          <circle cx="12" cy="12" r="10" fill="currentColor" />
          <path d="m17.6 9.6-7 7-4.3-4.3L7.7 11l2.9 2.9 5.7-5.6 1.3 1.4Z" fill="Canvas" />
        </>
      ) : type === 'error' ? (
        <>
          <path
            d="M8.25 21 3 15.75v-7.5L8.25 3h7.5L21 8.25v7.5L15.75 21h-7.5Z"
            fill="currentColor"
          />
          <path
            d="m12 13.4-2.85 2.85-1.4-1.4L10.6 12 7.75 9.15l1.4-1.4L12 10.6l2.85-2.85 1.4 1.4L13.4 12l2.85 2.85-1.4 1.4L12 13.4Z"
            fill="Canvas"
          />
        </>
      ) : type === 'warning' ? (
        <>
          <path d="M1 21 12 2l11 19H1Z" fill="currentColor" />
          <path d="M13 15h-2v-5h2v5Z" fill="Canvas" />
          <circle cx="12" cy="17" r="1" fill="Canvas" />
        </>
      ) : (
        <>
          <circle cx="12" cy="12" r="10" fill="currentColor" />
          <circle cx="12" cy="8" r="1" fill="Canvas" />
          <path d="M11 11h2v6h-2z" fill="Canvas" />
        </>
      )}
    </svg>
  );
}

/** Mount empty before an operation, then update the message when its banner changes. */
export function NotificationBannerStatus({
  children,
  priority = 'polite',
}: {
  children: string;
  priority?: 'polite' | 'assertive';
}) {
  return (
    <span
      className={styles.status}
      role={priority === 'assertive' ? 'alert' : 'status'}
      aria-atomic="true"
    >
      {children}
    </span>
  );
}

export type NotificationBannerProps = {
  type?: NotificationType;
  variant?: 'standard' | 'color-chip';
  heading: string;
  headingAs?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  timestamp?: { dateTime: string; label: string };
  children?: ReactNode;
  onDismiss?: () => void;
  closeLabel?: string;
  closeRef?: Ref<HTMLButtonElement>;
  className?: string;
} & (
  | { href: string; linkLabel: string; actions?: never }
  | { href?: never; linkLabel?: never; actions?: ReactNode }
);

/** With href, keep the banner body noninteractive. Use actions instead for multiple destinations. */
export function NotificationBanner({
  type = notificationDefaults.type,
  variant = notificationDefaults.variant,
  heading,
  headingAs: Heading = notificationDefaults.headingAs,
  timestamp,
  children,
  onDismiss,
  closeLabel = notificationDefaults.closeLabel,
  closeRef,
  href,
  linkLabel,
  actions,
  className = '',
}: NotificationBannerProps) {
  const headingId = useId();
  const classes = bannerClasses(type, variant, className);
  const actionStyle: CSSProperties & BannerClasses['actionStyle'] = {
    ...classes.actionStyle,
  };
  return (
    <section
      aria-labelledby={headingId}
      className={classes.root}
      data-type={type}
      data-style={variant}
    >
      <Heading id={headingId} className={styles.heading}>
        <NotificationIcon type={type} className={classes.icon} />
        <span className={styles.headingText}>{heading}</span>
      </Heading>
      {onDismiss && (
        <button ref={closeRef} type="button" className={styles.close} onClick={onDismiss}>
          <svg className={styles.closeIcon} viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="m6.4 18.6-1-1 5.5-5.6-5.6-5.6 1.1-1 5.6 5.5 5.6-5.6 1 1.1L13 12l5.6 5.6-1 1L12 13l-5.6 5.6Z"
              fill="currentColor"
            />
          </svg>
          <span className={styles.closeLabel}>{closeLabel}</span>
        </button>
      )}
      {(timestamp || children) && (
        <div className={styles.body}>
          {timestamp && (
            <p className={styles.timestamp}>
              <time dateTime={timestamp.dateTime}>{timestamp.label}</time>
            </p>
          )}
          {children}
        </div>
      )}
      {(href || actions) && (
        <div className={classes.actions} style={actionStyle}>
          {href ? (
            <a className={styles.link} href={href}>
              <span className={styles.linkLabel}>{linkLabel}</span>
            </a>
          ) : (
            actions
          )}
        </div>
      )}
    </section>
  );
}
