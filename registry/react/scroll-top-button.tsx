'use client';

import { cn } from 'cn';
import type { RefObject } from 'react';
import './dads-theme.css';

const styles = {
  root: [
    'dads-scroll-top-button',
    'inline-flex items-center justify-center size-14 p-0 border border-solid border-current',
    'rounded-full text-dads-key-900 bg-dads-white cursor-pointer',
    'hover:text-dads-key-1000 hover:bg-dads-key-200',
    'active:text-dads-key-1200 active:bg-dads-key-300',
  ].join(' '),
};

export interface ScrollTopButtonProps {
  /** A focusable heading or landmark at the start of the page, e.g. tabIndex={-1}. */
  topRef: RefObject<HTMLElement | null>;
  label?: string;
  className?: string;
}

/** @deprecated Legacy use only. Do not add to new designs; prefer native browser navigation. */
export function ScrollTopButton({ topRef, label = 'ページの先頭へ戻る', className = '' }: ScrollTopButtonProps) {
  return <button className={cn(styles.root, className)} type="button" aria-label={label} onClick={() => {
    topRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }}>
    <svg aria-hidden="true" width="15" height="16" viewBox="0 0 15 16"><path d="M6.75 15.5L6.75 3.37303L1.05383 9.06918L0 7.99998L7.49997 0.5L15 7.99998L13.9461 9.06918L8.24995 3.37303L8.24995 15.5H6.75Z" fill="currentColor" /></svg>
  </button>;
}
