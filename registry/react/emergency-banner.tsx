'use client';

import { cn } from 'cn';
import { useId } from 'react';
import type { ReactNode } from 'react';
import './dads-theme.css';

const styles = {
  root: [
    'dads-emergency-banner',
    'grid gap-y-2 border-6 border-solid border-dads-warning-orange-1',
    'bg-dads-white py-3.5 px-2.5 text-dads-gray-800 font-normal text-base',
    'leading-[1.7] font-dads tracking-[0.02em]',
    'md:gap-y-4 md:p-6.5',
  ].join(' '),
  header: 'dads-emergency-banner__header grid gap-y-2',
  heading: [
    'dads-emergency-banner__heading',
    'mt-0 mb-0 font-bold text-xl leading-normal [text-spacing-trim:trim-start]',
    'md:text-2xl',
  ].join(' '),
  timestamp: 'dads-emergency-banner__timestamp block [text-autospace:normal]',
  body: [
    'dads-emergency-banner__body',
    'grid gap-y-2',
    '[&>*]:mt-0 [&>*]:mb-0',
    'md:gap-y-4 md:text-xl md:leading-normal md:tracking-[0.02em]',
  ].join(' '),
  action: 'dads-emergency-banner__action pt-2 md:flex md:justify-center md:pt-3 md:pb-1',
  button: [
    'dads-emergency-banner__button',
    'relative block box-border w-full border-2 border-solid border-transparent',
    'rounded-[calc(var(--dads-radius-md)_*_1.5)] bg-dads-error-1 p-4.5',
    'text-dads-white text-center font-bold text-base leading-none tracking-[0.02em]',
    'no-underline',
    'md:w-fit md:min-w-1/2 md:[border-width:4px] md:rounded-[calc(var(--dads-radius-md)_*_2)] md:p-5',
    'hover:bg-dads-error-2 hover:underline hover:decoration-1',
    'hover:underline-offset-3',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    'after:absolute after:inset-0 after:border-2 after:border-solid after:border-dads-white',
    `after:rounded-[calc(var(--dads-radius-md)_*_1.25)] after:content-['']`,
    'md:after:[border-width:4px] md:after:rounded-[calc(var(--dads-radius-md)_*_1.5)]',
    'forced-colors:after:inset-1 forced-colors:after:[border-width:2px]',
    'forced-colors:after:rounded-lg',
  ].join(' '),
  buttonIcon: `dads-emergency-banner__button-icon inline-block fill-current [vertical-align:-0.15em] before:content-['_']`,
  buttonIconGlyph: 'dads-emergency-banner__button-icon-glyph block size-4',
};

export type EmergencyBannerProps = {
  heading: string;
  headingAs?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  timestamp?: { dateTime: string; label: string };
  children?: ReactNode;
  action?: { href: string; label: string; newTab?: boolean };
  className?: string;
};

export function EmergencyBanner({ heading, headingAs: Heading = 'h2', timestamp, children, action, className = '' }: EmergencyBannerProps) {
  const headingId = useId();
  return <article className={cn(styles.root, className)} aria-labelledby={headingId}>
    <header className={styles.header}>
      <Heading id={headingId} className={styles.heading}>【緊急】{heading}</Heading>
      {timestamp && <time className={styles.timestamp} dateTime={timestamp.dateTime}>{timestamp.label}</time>}
    </header>
    {children && <div className={styles.body}>{children}</div>}
    {action && <div className={styles.action}><a className={styles.button} href={action.href} target={action.newTab ? '_blank' : undefined} rel={action.newTab ? 'noopener' : undefined}>
      {action.label}{action.newTab && <> <span className={styles.buttonIcon}><svg className={styles.buttonIconGlyph} viewBox="0 0 48 48" role="img" aria-label="新規タブで開きます"><path d="M22 6V9H9V39H39V26H42V42H6V6H22ZM42 6V20H39V11.2L21 29L19 27L36.8 9H28V6H42Z" fill="currentColor" /></svg></span></>}
    </a></div>}
  </article>;
}
