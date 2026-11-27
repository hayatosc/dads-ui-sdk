import { cn } from 'cn';
import type { ReactNode } from 'react';
import './dads-theme.css';

const styles = {
  root: [
    'dads-bottom-navigation',
    '[border-top:1px_solid_var(--color-neutral-solid-gray-420)] bg-dads-white',
    '[&_ul]:m-0 [&_ul]:p-0 [&_ul]:flex [&_ul]:flex-wrap [&_ul]:list-none',
    '[&_li]:flex [&_li]:flex-[1_1_5rem] [&_li]:min-w-0',
    '[&_a]:flex-1 [&_a]:flex [&_a]:flex-col [&_a]:justify-center [&_a]:items-center [&_a]:gap-1',
    '[&_a]:min-h-14 [&_a]:p-2 [&_a]:text-center [&_a]:wrap-anywhere',
    '[&_a]:text-dads-gray-800 [&_a]:font-dads',
    '[&_a]:text-base [&_a]:font-normal [&_a]:leading-[1.3] [&_a]:no-underline',
    '[&_a[aria-current]]:[border-top:4px_solid] [&_a[aria-current]]:text-dads-key-900',
    '[&_a[aria-current]]:bg-dads-key-50 [&_a[aria-current]]:font-bold',
    '[&_a:hover]:bg-dads-gray-50 [&_a:hover]:underline',
    '[&_a:focus-visible]:-outline-offset-4',
  ].join(' '),
};

export interface BottomNavigationProps {
  label: string;
  currentHref: string;
  items: readonly { href: string; label: string; icon?: ReactNode }[];
  className?: string;
}

/** @deprecated Legacy use only. Choose header navigation for new designs. Keep this bar in document flow. */
export function BottomNavigation({ label, items, currentHref, className = '' }: BottomNavigationProps) {
  return <nav aria-label={label} className={cn(styles.root, className)}>
    <ul role="list">{items.map(({ href, label: text, icon }) => <li key={href}>
      <a href={href} aria-current={href === currentHref ? 'page' : undefined}>{icon && <span aria-hidden="true">{icon}</span>}{text}</a>
    </li>)}</ul>
  </nav>;
}
