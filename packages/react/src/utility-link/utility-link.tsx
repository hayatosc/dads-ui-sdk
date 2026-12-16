import { cn } from '@dads-ui/styles/dads-cn';
import type { ComponentProps, ReactNode } from 'react';
import { styles } from '@dads-ui/styles/utility-link';
import '@dads-ui/styles/theme.css';

export interface UtilityLinkProps extends ComponentProps<'a'> {
  href: string;
  children: ReactNode;
  leadIcon?: ReactNode;
  newTabLabel?: string;
}

export function UtilityLink({
  leadIcon,
  children,
  target,
  className = '',
  newTabLabel = '新規タブで開きます',
  ...props
}: UtilityLinkProps) {
  return (
    <a {...props} target={target} className={cn(styles.root, className)}>
      {leadIcon && (
        <span className={styles.leadIcon} aria-hidden="true">
          {leadIcon}
        </span>
      )}{' '}
      <span className={styles.label}>{children}</span>
      {/* The _blank keyword is ASCII case-insensitive. */}
      {target?.toLowerCase() === '_blank' && (
        <>
          {' '}
          <svg
            className={styles.tailIcon}
            role="img"
            aria-label={newTabLabel}
            width="16"
            height="16"
            viewBox="0 0 48 48"
            fill="currentColor"
          >
            <path d="M22 6V9H9V39H39V26H42V42H6V6H22ZM42 6V20H39V11.2L21 29L19 27L36.8 9H28V6H42Z" />
          </svg>
        </>
      )}
    </a>
  );
}
