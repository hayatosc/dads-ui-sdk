'use client';

import { cn } from '@dads-ui/styles/dads-cn';
import { useState } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  type NavigationMenuProps,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from '@ui-sdk/react/navigation-menu';
import { styles } from '@dads-ui/styles/mega-menu';
import '@dads-ui/styles/theme.css';

export interface MegaMenuProps extends Pick<
  NavigationMenuProps,
  'id' | 'aria-label' | 'aria-labelledby' | 'style'
> {
  children: ReactNode;
  className?: string;
}

export function MegaMenu({
  children,
  className = '',
  'aria-label': label = 'メインメニュー',
  ...props
}: MegaMenuProps) {
  const [anchor, setAnchor] = useState<HTMLUListElement | null>(null);
  return (
    <NavigationMenu
      {...props}
      aria-label={label}
      className={cn(styles.root, className)}
      openOnHover={false}
    >
      <NavigationMenuList ref={setAnchor} className={styles.list}>
        {children}
      </NavigationMenuList>
      <NavigationMenuViewport anchor={anchor} align="start" className={styles.viewport} />
    </NavigationMenu>
  );
}

export interface MegaMenuSectionProps {
  label: string;
  overviewHref: string;
  overviewLabel: string;
  description?: ReactNode;
  /** Include every child destination in this section, using MegaMenuLink. */
  children: ReactNode;
  className?: string;
}

export function MegaMenuSection({
  label,
  overviewHref,
  overviewLabel,
  description,
  children,
  className = '',
}: MegaMenuSectionProps) {
  return (
    <NavigationMenuItem>
      <NavigationMenuTrigger className={styles.item}>
        <span className={styles.label}>{label}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 17 3 8l1-1 8 8 8-8 1 1Z" fill="currentColor" />
        </svg>
      </NavigationMenuTrigger>
      <NavigationMenuContent className={cn(styles.content, className)}>
        <div className={styles.summary}>
          <strong>{label}</strong>
          {description}
          <NavigationMenuLink href={overviewHref}>{overviewLabel}</NavigationMenuLink>
        </div>
        <ul className={styles.destinations}>{children}</ul>
      </NavigationMenuContent>
    </NavigationMenuItem>
  );
}

type MegaMenuLinkProps = Omit<ComponentPropsWithoutRef<typeof NavigationMenuLink>, 'className'> & {
  href: string;
  className?: string;
};

export function MegaMenuLink(props: MegaMenuLinkProps) {
  return (
    <li>
      <NavigationMenuLink {...props} />
    </li>
  );
}

/** A top-level destination that does not open a panel. */
export function MegaMenuDirectLink({ className = '', ...props }: MegaMenuLinkProps) {
  return (
    <NavigationMenuItem>
      <NavigationMenuLink {...props} className={cn(styles.item, className)} />
    </NavigationMenuItem>
  );
}
