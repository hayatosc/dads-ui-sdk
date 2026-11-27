'use client';

import { cn } from 'cn';
import { useState } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import {
  NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink,
  NavigationMenuList, type NavigationMenuProps, NavigationMenuTrigger, NavigationMenuViewport,
} from '@ui-sdk/react/navigation-menu';
import './dads-theme.css';

const styles = {
  root: 'dads-mega-menu text-dads-gray-900 font-dads',
  viewport: [
    'dads-mega-menu__viewport',
    'text-dads-gray-900 font-dads',
    'w-[min(var(--anchor-width),var(--available-width))] max-h-(--available-height) overflow-auto z-10 border',
    'border-solid border-dads-gray-420 bg-dads-white',
    '[box-shadow:0_0.25rem_0.5rem_var(--color-neutral-opacity-gray-100)]',
  ].join(' '),
  list: [
    'dads-mega-menu__list',
    'flex flex-wrap items-stretch m-0 p-0 list-none [border-bottom:1px_solid_var(--color-neutral-solid-gray-420)]',
  ].join(' '),
  item: [
    'dads-mega-menu__item',
    'relative inline-flex items-center gap-1 min-h-16 py-4 px-5 bg-transparent border-0',
    'text-inherit no-underline [font-family:inherit] [font-size:inherit] [font-weight:inherit] leading-[1.3]',
    '[font-style:inherit] cursor-pointer',
    'hover:bg-dads-gray-50',
    'focus-visible:bg-dads-yellow-300',
    `[&[aria-expanded='true']]:font-bold`,
    `[&[aria-expanded='true']::after]:absolute [&[aria-expanded='true']::after]:[inset:auto_0_0]`,
    `[&[aria-expanded='true']::after]:[border-bottom:4px_solid_currentColor]`,
    `[&[aria-expanded='true']::after]:content-['']`,
    `[&[aria-expanded='true']_svg]:[transform:rotate(180deg)]`,
  ].join(' '),
  content: [
    'dads-mega-menu__content',
    'grid grid-cols-[minmax(0,1fr)_minmax(0,3fr)] gap-6 p-6 wrap-anywhere',
    '[&_a:any-link]:text-dads-key-1000 [&_a:any-link]:underline',
    '[&_a:any-link]:underline-offset-3',
    '[@media(max-width:47.99rem)]:grid-cols-[1fr]',
  ].join(' '),
  summary: [
    'dads-mega-menu__summary',
    'grid content-start justify-items-start gap-3 pe-6',
    '[border-inline-end:1px_solid_var(--color-neutral-solid-gray-420)]',
    '[&_strong]:text-xl',
    '[@media(max-width:47.99rem)]:[border-inline-end:0] [@media(max-width:47.99rem)]:pe-0',
  ].join(' '),
  destinations: [
    'dads-mega-menu__destinations',
    'grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] content-start gap-3 m-0 p-0 list-none',
  ].join(' '),
};

export interface MegaMenuProps extends Pick<NavigationMenuProps, 'id' | 'aria-label' | 'aria-labelledby' | 'style'> {
  children: ReactNode;
  className?: string;
}

export function MegaMenu({ children, className = '', 'aria-label': label = 'メインメニュー', ...props }: MegaMenuProps) {
  const [anchor, setAnchor] = useState<HTMLUListElement | null>(null);
  return (
    <NavigationMenu {...props} aria-label={label} className={cn(styles.root, className)} openOnHover={false}>
      <NavigationMenuList ref={setAnchor} className={styles.list}>{children}</NavigationMenuList>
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

export function MegaMenuSection({ label, overviewHref, overviewLabel, description, children, className = '' }: MegaMenuSectionProps) {
  return (
    <NavigationMenuItem>
      <NavigationMenuTrigger className={styles.item}>
        {label}
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 17 3 8l1-1 8 8 8-8 1 1Z" fill="currentColor" /></svg>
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

type MegaMenuLinkProps = Omit<ComponentPropsWithoutRef<typeof NavigationMenuLink>, 'className'> & { href: string; className?: string };

export function MegaMenuLink(props: MegaMenuLinkProps) {
  return <li><NavigationMenuLink {...props} /></li>;
}

/** A top-level destination that does not open a panel. */
export function MegaMenuDirectLink({ className = '', ...props }: MegaMenuLinkProps) {
  return <NavigationMenuItem><NavigationMenuLink {...props} className={cn(styles.item, className)} /></NavigationMenuItem>;
}
