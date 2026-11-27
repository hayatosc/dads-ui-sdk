'use client';

import { cn } from 'cn';
import type { ReactNode, Ref } from 'react';
import { styles } from '@dads-ui/styles/chip-tag';
import '@dads-ui/styles/theme.css';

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
export function ChipTag({
  children,
  icon,
  onRemove,
  removeLabel,
  disabled,
  className = '',
  ref,
}: ChipTagProps) {
  return (
    <button
      ref={ref}
      type="button"
      className={cn(styles.root, className)}
      disabled={disabled}
      aria-label={removeLabel ?? `${children}を解除`}
      onClick={onRemove}
    >
      {icon && <span aria-hidden="true">{icon}</span>}
      <span>{children}</span>
      <svg
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="m3 3 10 10M13 3 3 13" />
      </svg>
    </button>
  );
}
