'use client';

import { cn } from 'cn';
import type { ReactNode, Ref } from 'react';
import './dads-theme.css';

const styles = {
  root: [
    'dads-chip-tag',
    'inline-flex items-center justify-center gap-1 max-w-full min-h-8 py-1 px-3 border border-solid',
    'border-dads-key-900 rounded-[9999px] bg-dads-key-50 text-dads-key-900',
    'font-dads [font-size:inherit] [font-weight:inherit] leading-[inherit]',
    '[font-style:inherit] cursor-pointer wrap-anywhere',
    '[&_svg]:shrink-0',
    '[&:enabled:hover]:bg-dads-key-100 [&:enabled:hover]:underline',
    '[&:enabled:active]:bg-dads-key-200',
    'disabled:text-dads-gray-600 disabled:border-current',
    'disabled:bg-dads-gray-50 disabled:cursor-default',
  ].join(' '),
};

export interface ChipTagProps {
  children: string;
  icon?: ReactNode;
  onRemove: () => void;
  removeLabel?: string;
  disabled?: boolean;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}

/** Use for a removable selection, not for deleting stored data. */
export function ChipTag({ children, icon, onRemove, removeLabel, disabled, className = '', ref }: ChipTagProps) {
  return <button ref={ref} type="button" className={cn(styles.root, className)} disabled={disabled}
    aria-label={removeLabel ?? `${children}を解除`} onClick={onRemove}>
    {icon && <span aria-hidden="true">{icon}</span>}
    <span>{children}</span>
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m3 3 10 10M13 3 3 13" /></svg>
  </button>;
}
