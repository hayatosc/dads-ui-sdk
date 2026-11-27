import { cn } from 'cn';
import type { ComponentProps } from 'react';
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
  label = 'メニュー',
  closeLabel = '閉じる',
  compact = false,
  className = '',
  ...props
}: HamburgerMenuButtonProps) {
  const text = expanded ? closeLabel : label;
  return (
    <button
      type="button"
      aria-expanded={expanded}
      className={cn(compact ? styles.hamburgerMenuIconButton : styles.root, className)}
      {...props}
    >
      {compact ? (
        <svg
          aria-hidden="true"
          className={styles.hamburgerMenuIconButtonIcon}
          viewBox="0 0 44 28"
          fill="currentColor"
        >
          <path
            d={
              expanded
                ? 'm13 26-2-2 9-9-9-9 2-2 9 9 9-9 2 2-9 9 9 9-2 2-9-9-9 9Z'
                : 'M39 23v2H5v-2h34Zm0-6H5v-2h34v2Zm0-8H5V7h34v2Z'
            }
          />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          className={styles.icon}
          viewBox={expanded ? '0 0 120 120' : '0 0 24 24'}
          fill="currentColor"
        >
          <path
            d={
              expanded
                ? 'M32 95L25 88L53 60L25 32L32 25L60 53L88 25L95 32L67 60L95 88L88 95L60 67L32 95Z'
                : 'M3 18V16H21V18H3ZM3 13V11H21V13H3ZM3 8V6H21V8H3Z'
            }
          />
        </svg>
      )}
      <span>{text}</span>
    </button>
  );
}
