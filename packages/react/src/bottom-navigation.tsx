import { cn } from 'cn';
import type { ReactNode } from 'react';
import { styles } from '@dads-ui/styles/bottom-navigation';
import '@dads-ui/styles/theme.css';

export interface BottomNavigationProps {
  label: string;
  currentHref: string;
  items: readonly { href: string; label: string; icon?: ReactNode }[];
  className?: string;
}

/** @deprecated Legacy use only. Choose header navigation for new designs. Keep this bar in document flow. */
export function BottomNavigation({
  label,
  items,
  currentHref,
  className = '',
}: BottomNavigationProps) {
  return (
    <nav aria-label={label} className={cn(styles.root, className)}>
      <ul role="list">
        {items.map(({ href, label: text, icon }) => (
          <li key={href}>
            <a href={href} aria-current={href === currentHref ? 'page' : undefined}>
              {icon && <span aria-hidden="true">{icon}</span>}
              {text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
