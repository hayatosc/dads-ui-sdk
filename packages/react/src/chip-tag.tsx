'use client';

import { isAriaDisabled } from '@dads-ui/core/aria-disabled';
import { cn } from '@dads-ui/styles/dads-cn';
import type { ReactNode, Ref } from 'react';
import { styles } from '@dads-ui/styles/chip-tag';
import '@dads-ui/styles/theme.css';

export interface ChipTagProps {
  children: string;
  icon?: ReactNode;
  onRemove: () => void;
  removeLabel?: string;
  disabled?: boolean;
  'aria-disabled'?: boolean | 'true' | 'false';
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}

// DADS keeps an aria-disabled control in the tab order, so cancel its activation instead.
function preventActivation(event: { preventDefault(): void; stopPropagation(): void }) {
  event.preventDefault();
  event.stopPropagation();
}

/** Use for a removable selection, not for deleting stored data. */
export function ChipTag({
  children,
  icon,
  onRemove,
  removeLabel,
  disabled,
  'aria-disabled': ariaDisabled,
  className = '',
  ref,
}: ChipTagProps) {
  const inert = isAriaDisabled(ariaDisabled);
  return (
    <button
      ref={ref}
      type="button"
      className={cn(styles.root, className)}
      disabled={disabled}
      aria-disabled={ariaDisabled}
      aria-label={removeLabel ?? `${children}を解除`}
      onClick={inert ? undefined : onRemove}
      onClickCapture={inert ? preventActivation : undefined}
    >
      {icon && (
        <span aria-hidden="true" className={styles.icon}>
          {icon}
        </span>
      )}
      <span className={styles.label}>{children}</span>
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
