'use client';

import { isAriaDisabled } from '@dads-ui/core/aria-disabled';
import { cn } from '@dads-ui/styles/dads-cn';
import type { ComponentProps } from 'react';
import { hamburgerMenuButtonView } from '@dads-ui/core/hamburger-menu-button.model';
import { styles } from '@dads-ui/styles/hamburger-menu-button';
import '@dads-ui/styles/theme.css';

export type HamburgerMenuButtonProps = Omit<ComponentProps<'button'>, 'children' | 'type'> & {
  expanded: boolean;
  label?: string;
  closeLabel?: string;
  compact?: boolean;
};

// DADS keeps an aria-disabled control in the tab order, so cancel its activation instead.
function preventActivation(event: { preventDefault(): void; stopPropagation(): void }) {
  event.preventDefault();
  event.stopPropagation();
}

export function HamburgerMenuButton({
  expanded,
  label,
  closeLabel,
  compact = false,
  className = '',
  onClick,
  onClickCapture,
  ...props
}: HamburgerMenuButtonProps) {
  const { text, icon } = hamburgerMenuButtonView(expanded, compact, label, closeLabel);
  const inert = isAriaDisabled(props['aria-disabled']);
  return (
    <button
      type="button"
      aria-expanded={expanded}
      className={cn(compact ? styles.hamburgerMenuIconButton : styles.root, className)}
      {...props}
      onClick={inert ? undefined : onClick}
      onClickCapture={inert ? preventActivation : onClickCapture}
    >
      <svg
        aria-hidden="true"
        className={compact ? styles.hamburgerMenuIconButtonIcon : styles.icon}
        viewBox={icon.viewBox}
        fill="currentColor"
      >
        <path d={icon.path} />
      </svg>
      <span className={compact ? undefined : styles.label}>{text}</span>
    </button>
  );
}
