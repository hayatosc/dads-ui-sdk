import { cn } from 'cn';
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

export function HamburgerMenuButton({
  expanded,
  label,
  closeLabel,
  compact = false,
  className = '',
  ...props
}: HamburgerMenuButtonProps) {
  const { text, icon } = hamburgerMenuButtonView(expanded, compact, label, closeLabel);
  return (
    <button
      type="button"
      aria-expanded={expanded}
      className={cn(compact ? styles.hamburgerMenuIconButton : styles.root, className)}
      {...props}
    >
      <svg
        aria-hidden="true"
        className={compact ? styles.hamburgerMenuIconButtonIcon : styles.icon}
        viewBox={icon.viewBox}
        fill="currentColor"
      >
        <path d={icon.path} />
      </svg>
      <span>{text}</span>
    </button>
  );
}
