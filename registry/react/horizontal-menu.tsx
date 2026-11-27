'use client';

import type { ReactNode } from 'react';
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger } from '@ui-sdk/react/navigation-menu';
import './dads-theme.css';

const styles = {
  root: [
    'dads-horizontal-menu',
    'm-0 flex items-stretch flex-wrap [border-bottom:1px_solid_var(--color-neutral-solid-gray-420)] p-0',
    'text-dads-gray-900 list-none font-bold text-base leading-[1.3]',
    'font-dads tracking-normal',
  ].join(' '),
  item: 'dads-horizontal-menu__item flex items-stretch relative',
  itemInner: [
    'dads-horizontal-menu__item-inner',
    'relative flex items-center gap-1 box-border min-h-16 border-0 bg-transparent py-4 px-5',
    'text-inherit [font-family:inherit] [font-size:inherit] [font-weight:inherit] leading-[inherit]',
    '[font-style:inherit] no-underline cursor-pointer',
    'hover:bg-dads-gray-50',
    'hover:after:absolute hover:after:right-0 hover:after:bottom-0 hover:after:left-0',
    `hover:after:[border-bottom:2px_solid_var(--color-neutral-black)] hover:after:content-['']`,
    '[&[aria-current]]:bg-dads-white [&[aria-current]]:text-dads-key-1000',
    '[&[aria-current]]:after:absolute [&[aria-current]]:after:right-0 [&[aria-current]]:after:bottom-0',
    '[&[aria-current]]:after:left-0 [&[aria-current]]:after:[border-bottom:4px_solid_var(--color-key-900)]',
    `[&[aria-current]]:after:content-['']`,
    '[&[aria-current]]:hover:text-dads-key-900 [&[aria-current]]:hover:underline',
    '[&[aria-current]]:hover:decoration-1 [&[aria-current]]:hover:underline-offset-3',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:rounded-sm focus-visible:bg-dads-yellow-300',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    '[&[aria-current]]:focus-visible:bg-dads-white',
  ].join(' '),
  frontIcon: 'dads-horizontal-menu__front-icon shrink-0 size-6',
  chevron: [
    'dads-horizontal-menu__chevron',
    'mt-1 box-content shrink-0 size-4',
    String.raw`[.dads-horizontal-menu\_\_item-inner[aria-expanded=true]_&]:[transform:rotate(180deg)]`,
  ].join(' '),
  panel: [
    'dads-horizontal-menu__panel',
    'z-1 w-max min-w-[min(12rem,var(--available-width))] max-w-(--available-width) max-h-(--available-height)',
    'overflow-auto py-2 text-dads-gray-800 bg-dads-white border border-solid',
    'border-dads-gray-420 rounded-lg',
    '[&_ul]:m-0 [&_ul]:p-0 [&_ul]:list-none',
  ].join(' '),
  sublink: [
    'dads-horizontal-menu__sublink',
    'flex items-center gap-2 min-h-11 py-2 px-4 text-inherit font-dads',
    'text-base font-normal leading-[1.3] no-underline',
    '[&[aria-current]]:text-dads-key-1000 [&[aria-current]]:bg-dads-key-100',
    '[&[aria-current]]:font-bold',
    'hover:bg-dads-gray-50 hover:underline',
    'focus-visible:-outline-offset-4',
  ].join(' '),
};

export interface HorizontalMenuLink {
  href: string;
  label: string;
  icon?: ReactNode;
}

export interface HorizontalMenuProps {
  label: string;
  items: readonly (HorizontalMenuLink | { id: string; label: string; icon?: ReactNode; links: readonly HorizontalMenuLink[] })[];
  currentHref?: string;
  className?: string;
}

export function HorizontalMenu({ label, items, currentHref, className }: HorizontalMenuProps) {
  function itemLabel(item: { label: string; icon?: ReactNode }) {
    return <>{item.icon && <span aria-hidden="true" className={styles.frontIcon}>{item.icon}</span>}{item.label}</>;
  }
  return <NavigationMenu aria-label={label} openOnHover={false} className={className ?? ''}>
    <NavigationMenuList className={styles.root}>
      {items.map(item => 'links' in item ? <NavigationMenuItem key={item.id} value={item.id} className={styles.item}>
        <NavigationMenuTrigger className={styles.itemInner} aria-current={item.links.some(link => link.href === currentHref) ? 'location' : undefined}>
          {itemLabel(item)}<svg aria-hidden="true" className={styles.chevron} width="16" height="16" viewBox="0 0 24 24"><path d="M12 17L3 8L4 7L12 15L20 7L21 8L12 17Z" fill="currentColor" /></svg>
        </NavigationMenuTrigger>
        <NavigationMenuContent align="start" className={styles.panel}>
          <ul role="list">{item.links.map(link => <li key={link.href}>
            <NavigationMenuLink className={styles.sublink} current={link.href === currentHref} href={link.href}>{itemLabel(link)}</NavigationMenuLink>
          </li>)}</ul>
        </NavigationMenuContent>
      </NavigationMenuItem> : <NavigationMenuItem key={item.href} className={styles.item}>
        <NavigationMenuLink className={styles.itemInner} href={item.href} current={item.href === currentHref}>{itemLabel(item)}</NavigationMenuLink>
      </NavigationMenuItem>)}
    </NavigationMenuList>
  </NavigationMenu>;
}
