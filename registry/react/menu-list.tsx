'use client';

import { cn } from 'cn';
import { useId, useState } from 'react';
import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import './dads-theme.css';

export const menuListStyles = {
  root: [
    'dads-menu-list',
    'relative z-0 m-0 list-none pl-0 text-dads-gray-800 font-normal text-base',
    'leading-[1.3] font-dads tracking-normal',
  ].join(' '),
  item: [
    'dads-menu-list__item',
    'flex items-center gap-x-2 box-border w-[stretch] border-0 bg-transparent pr-4 pl-4',
    'text-inherit text-left [font-family:inherit] [font-size:inherit] [font-weight:inherit] leading-[inherit]',
    '[font-style:inherit] tracking-[inherit] no-underline decoration-1',
    'data-[size=regular]:min-h-11 data-[size=regular]:pt-2.5 data-[size=regular]:pb-2.5',
    'data-[size=regular]:leading-[1.3]',
    'data-[size=small]:min-h-9 data-[size=small]:pt-1.5 data-[size=small]:pb-1.5',
    'data-[size=small]:leading-[1.2]',
    'data-[type=standard]:ml-[calc(1rem_*_var(--menu-list-indentation,0))]',
    'data-[type=standard]:data-[size=regular]:rounded-lg',
    'data-[type=standard]:data-[size=small]:rounded-sm',
    'data-[type=box]:rounded-none',
    'data-[type=box]:pl-[calc(4_*_var(--dads-space)_+_1rem_*_var(--menu-list-indentation,0))]',
    'data-current:bg-dads-key-100 data-current:text-dads-key-1000 data-current:font-bold',
    '[&:has(+*_[data-current])]:bg-dads-key-50 [&:has(+*_[data-current])]:text-dads-key-1000',
    'hover:bg-dads-gray-50 hover:underline hover:underline-offset-3',
    'data-current:hover:bg-dads-key-50 data-current:hover:text-dads-key-900',
    '[@media(hover:hover)]:[&:has(+*_[data-current]):hover]:bg-dads-key-50',
    '[@media(hover:hover)]:[&:has(+*_[data-current]):hover]:text-dads-key-900',
    'focus-visible:relative focus-visible:z-1 focus-visible:bg-dads-yellow-300',
    'data-[type=standard]:focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)]',
    'data-[type=standard]:focus-visible:outline-offset-2',
    'data-[type=standard]:focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    'data-[type=box]:focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)]',
    'data-[type=box]:focus-visible:-outline-offset-4',
    'data-[type=box]:focus-visible:[box-shadow:inset_0_0_0_0.375rem_var(--color-primitive-yellow-300)]',
    'data-current:focus-visible:bg-dads-key-100',
    '[&:has(+*_[data-current]):focus-visible]:bg-dads-key-50',
    String.raw`[&_.dads-menu-list\_\_front-icon]:shrink-0`,
    String.raw`[&_.dads-menu-list\_\_tail-icon]:inline-block [&_.dads-menu-list\_\_tail-icon]:[vertical-align:-0.15em]`,
  ].join(' '),
  endIcon: [
    'dads-menu-list__end-icon',
    'mt-0.5 -mr-1 ml-auto shrink-0',
    String.raw`[.dads-menu-list\_\_item[data-expanded]_&]:[transform:rotate(180deg)]`,
  ].join(' '),
};

export type MenuListProps = ComponentProps<'ul'> & { indent?: number };

export function MenuList({ indent = 0, style, className = '', ...props }: MenuListProps) {
  const listStyle: CSSProperties & { '--menu-list-indentation': number } = { ...style, '--menu-list-indentation': indent };
  return <ul {...props} className={cn(menuListStyles.root, className)} style={listStyle} />;
}

type MenuListItemStyle = {
  variant?: 'standard' | 'box';
  size?: 'regular' | 'small';
  className?: string | undefined;
};

export function menuListItemAttributes({ variant = 'standard', size = 'regular', className = '' }: MenuListItemStyle) {
  return { className: cn(menuListStyles.item, className), 'data-type': variant, 'data-size': size };
}

export type MenuListLinkProps = ComponentProps<'a'> & MenuListItemStyle & { href: string };
export function MenuListLink({ variant = 'standard', size = 'regular', className, ...props }: MenuListLinkProps) {
  const current = props['aria-current'];
  return <a {...props} {...menuListItemAttributes({ variant, size, className })} data-current={current && current !== 'false' ? '' : undefined} />;
}

export type MenuListButtonProps = Omit<ComponentProps<'button'>, 'type'> & MenuListItemStyle;
export function MenuListButton({ variant = 'standard', size = 'regular', className, ...props }: MenuListButtonProps) {
  return <button {...props} type="button" {...menuListItemAttributes({ variant, size, className })} />;
}

export function MenuListDisclosure({ label, children, className, defaultExpanded = false, variant = 'standard', size = 'regular', indent = 1 }: MenuListItemStyle & {
  label: ReactNode;
  children: ReactNode;
  defaultExpanded?: boolean;
  indent?: number;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const id = useId();
  return (
    <li>
      <MenuListButton className={className} variant={variant} size={size} aria-controls={id} aria-expanded={expanded} data-expanded={expanded ? '' : undefined} onClick={() => setExpanded(!expanded)}>
        {label}
        <svg className={menuListStyles.endIcon} width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12.5 17.1 3.5 8l1-1 8 8 8-8 1 1-9 9.1Z" />
        </svg>
      </MenuListButton>
      <MenuList hidden={!expanded} id={id} indent={indent}>{children}</MenuList>
    </li>
  );
}
