'use client';

import { cn } from 'cn';
import { useId } from 'react';
import type { ReactNode, Ref } from 'react';
import './dads-theme.css';

const palettes = {
  success: {
    border: 'border-dads-success-2',
    icon: 'text-dads-success-2',
    stripe: 'inset-shadow-dads-success-2',
    actions:
      '[--color-key-900:var(--color-semantic-success-2)] [--color-key-1000:var(--color-primitive-green-1000)] [--color-key-1200:var(--color-primitive-green-1200)] [--color-key-200:var(--color-primitive-green-200)] [--color-key-300:var(--color-primitive-green-300)]',
  },
  error: {
    border: 'border-dads-error-1',
    icon: 'text-dads-error-1',
    stripe: 'inset-shadow-dads-error-1',
    actions:
      '[--color-key-900:var(--color-semantic-error-1)] [--color-key-1000:var(--color-primitive-red-1000)] [--color-key-1200:var(--color-primitive-red-1200)] [--color-key-200:var(--color-primitive-red-200)] [--color-key-300:var(--color-primitive-red-300)]',
  },
  warning: {
    border: 'border-dads-warning-yellow-2',
    icon: 'text-dads-warning-yellow-2',
    stripe: 'inset-shadow-dads-yellow-400',
    actions:
      '[--color-key-900:var(--color-semantic-warning-yellow-2)] [--color-key-1000:var(--color-primitive-yellow-1000)] [--color-key-1200:var(--color-primitive-yellow-1200)] [--color-key-200:var(--color-primitive-yellow-200)] [--color-key-300:var(--color-primitive-yellow-300)]',
  },
  'info-1': {
    border: 'border-dads-blue-900',
    icon: 'text-dads-blue-900',
    stripe: 'inset-shadow-dads-blue-900',
    actions:
      '[--color-key-900:var(--color-primitive-blue-900)] [--color-key-1000:var(--color-primitive-blue-1000)] [--color-key-1200:var(--color-primitive-blue-1200)] [--color-key-200:var(--color-primitive-blue-200)] [--color-key-300:var(--color-primitive-blue-300)]',
  },
  'info-2': {
    border: 'border-dads-gray-536',
    icon: 'text-dads-gray-536',
    stripe: 'inset-shadow-dads-gray-536',
    actions:
      '[--color-key-900:var(--color-neutral-solid-gray-800)] [--color-key-1000:var(--color-neutral-solid-gray-900)] [--color-key-1200:var(--color-neutral-black)] [--color-key-200:var(--color-neutral-solid-gray-200)] [--color-key-300:var(--color-neutral-solid-gray-300)]',
  },
};

const styles = {
  root: 'dads-notification-banner relative grid grid-cols-[1.5rem_1fr_auto] grid-rows-[minmax(2.25rem,auto)] gap-4 bg-dads-white px-4 pt-2 pb-6 font-dads text-base/[1.7] tracking-[0.02em] text-dads-gray-800 md:grid-cols-[2.25rem_1fr_auto] md:gap-x-6 md:px-6 md:pt-6 md:pb-8 [&_.dads-button]:w-auto',
  status: 'dads-notification-banner__status sr-only',
  icon: [
    'dads-notification-banner__icon',
    'justify-self-center size-7 max-w-none max-h-none pt-0.75',
    'md:-mt-1 md:-mb-1 md:size-11 md:p-0',
    'forced-colors:text-current',
  ].join(' '),
  heading: 'dads-notification-banner__heading col-span-2 mt-0 mb-0 grid grid-cols-subgrid gap-[inherit]',
  headingText: [
    'dads-notification-banner__heading-text',
    'pt-0.75 text-dads-gray-900 font-bold text-[1.0625rem] leading-[1.7]',
    'tracking-[0.02em]',
    'md:pt-0.5 md:text-xl md:leading-normal',
  ].join(' '),
  close: [
    'dads-notification-banner__close',
    '-mr-3 flex self-start items-center gap-x-1 bg-transparent rounded-lg border-0',
    'border-none pt-1 pr-3 pb-1.5 pl-3 text-dads-gray-900 [font-family:inherit]',
    '[font-size:inherit] [font-weight:inherit] leading-none [font-style:inherit] tracking-[inherit] relative z-1',
    'hover:bg-dads-gray-50 hover:underline hover:decoration-1',
    'hover:underline-offset-3',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:bg-dads-yellow-300',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
  ].join(' '),
  closeIcon: 'dads-notification-banner__close-icon mt-0.5 size-6',
  body: [
    'dads-notification-banner__body',
    '-mt-1 grid gap-y-2 col-[1_/_4] text-dads-gray-800',
    'md:mt-0 md:col-[2_/_4]',
    '[&>*]:mt-0 [&>*]:mb-0',
  ].join(' '),
  timestamp: 'dads-notification-banner__timestamp [&_time]:[text-autospace:normal]',
  actions: [
    'dads-notification-banner__actions',
    '-mb-2 grid gap-2 col-[1_/_4]',
    'md:grid-flow-col md:gap-4 md:col-[2_/_4] md:justify-end',
  ].join(' '),
  link: [
    'dads-notification-banner__link',
    'flex justify-center items-center min-h-12 min-w-24 py-2 px-4 border-4 border-double',
    'border-transparent rounded-lg bg-dads-key-900 text-dads-white',
    'no-underline font-bold leading-none',
    'hover:bg-dads-key-1000 hover:underline',
    'active:bg-dads-key-1200',
    `after:content-[''] after:absolute after:inset-0 after:rounded-[inherit]`,
    'focus-visible:after:[outline:4px_solid_var(--color-neutral-black)] focus-visible:after:outline-offset-2',
  ].join(' '),
};

const typeNames = {
  success: '成功',
  error: 'エラー',
  warning: '警告',
  'info-1': 'インフォメーション',
  'info-2': 'インフォメーション',
};
type NotificationType = keyof typeof typeNames;

function NotificationIcon({ type }: { type: NotificationType }) {
  return (
    <svg
      className={cn(styles.icon, palettes[type].icon)}
      viewBox="0 0 24 24"
      role="img"
      aria-label={typeNames[type]}
    >
      {type === 'success' ? (
        <>
          <circle cx="12" cy="12" r="10" fill="currentColor" />
          <path d="m17.6 9.6-7 7-4.3-4.3L7.7 11l2.9 2.9 5.7-5.6 1.3 1.4Z" fill="Canvas" />
        </>
      ) : type === 'error' ? (
        <>
          <path d="M8.25 21 3 15.75v-7.5L8.25 3h7.5L21 8.25v7.5L15.75 21h-7.5Z" fill="currentColor" />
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
    <span className={styles.status} role={priority === 'assertive' ? 'alert' : 'status'} aria-atomic="true">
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
  type = 'info-1',
  variant = 'standard',
  heading,
  headingAs: Heading = 'h2',
  timestamp,
  children,
  onDismiss,
  closeLabel = '閉じる',
  closeRef,
  href,
  linkLabel,
  actions,
  className = '',
}: NotificationBannerProps) {
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        styles.root,
        palettes[type].border,
        variant === 'color-chip'
          ? [
              'border-2 pl-6 inset-shadow-[8px_0_0_0] md:pl-10 md:inset-shadow-[16px_0_0_0]',
              palettes[type].stripe,
            ]
          : 'rounded-xl border-3',
        className,
      )}
      data-type={type}
      data-style={variant}
    >
      <Heading id={headingId} className={styles.heading}>
        <NotificationIcon type={type} />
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
          {closeLabel}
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
        <div className={cn(styles.actions, palettes[type].actions)}>
          {href ? (
            <a className={styles.link} href={href}>
              {linkLabel}
            </a>
          ) : (
            actions
          )}
        </div>
      )}
    </section>
  );
}
