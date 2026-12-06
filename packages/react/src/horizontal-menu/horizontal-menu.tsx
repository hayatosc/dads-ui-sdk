'use client';

import type { ReactNode } from 'react';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@ui-sdk/react/navigation-menu';
import { styles } from '@dads-ui/styles/horizontal-menu';
import '@dads-ui/styles/theme.css';

export interface HorizontalMenuLink {
  href: string;
  label: string;
  icon?: ReactNode;
}

export interface HorizontalMenuProps {
  label: string;
  items: readonly (
    | HorizontalMenuLink
    | { id: string; label: string; icon?: ReactNode; links: readonly HorizontalMenuLink[] }
  )[];
  currentHref?: string;
  className?: string;
}

export function HorizontalMenu({ label, items, currentHref, className }: HorizontalMenuProps) {
  function itemLabel(item: { label: string; icon?: ReactNode }) {
    return (
      <>
        {item.icon && (
          <span aria-hidden="true" className={styles.frontIcon}>
            {item.icon}
          </span>
        )}
        <span className={styles.label}>{item.label}</span>
      </>
    );
  }
  return (
    <NavigationMenu aria-label={label} openOnHover={false} className={className ?? ''}>
      <NavigationMenuList className={styles.root}>
        {items.map((item) =>
          'links' in item ? (
            <NavigationMenuItem key={item.id} value={item.id} className={styles.item}>
              <NavigationMenuTrigger
                className={styles.itemInner}
                aria-current={
                  item.links.some((link) => link.href === currentHref) ? 'location' : undefined
                }
              >
                {itemLabel(item)}
                <svg
                  aria-hidden="true"
                  className={styles.chevron}
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 17L3 8L4 7L12 15L20 7L21 8L12 17Z" fill="currentColor" />
                </svg>
              </NavigationMenuTrigger>
              <NavigationMenuContent align="start" className={styles.panel}>
                <ul role="list">
                  {item.links.map((link) => (
                    <li key={link.href}>
                      <NavigationMenuLink
                        className={styles.sublink}
                        current={link.href === currentHref}
                        href={link.href}
                      >
                        {itemLabel(link)}
                      </NavigationMenuLink>
                    </li>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
          ) : (
            <NavigationMenuItem key={item.href} className={styles.item}>
              <NavigationMenuLink
                className={styles.itemInner}
                href={item.href}
                current={item.href === currentHref}
              >
                {itemLabel(item)}
              </NavigationMenuLink>
            </NavigationMenuItem>
          ),
        )}
      </NavigationMenuList>
    </NavigationMenu>
  );
}
