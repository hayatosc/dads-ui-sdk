'use client';

import { cn } from 'cn';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@ui-sdk/react/menu';
import type { ReactNode } from 'react';
import { menuListItemAttributes, menuListStyles } from './menu-list';
import './dads-theme.css';

const styles = {
  root: [
    'dads-menu-list-box',
    'relative block w-fit text-dads-gray-900 font-normal text-base leading-[1.2]',
    'font-dads tracking-[0.02em]',
  ].join(' '),
  opener: [
    'dads-menu-list-box__opener',
    'flex items-center box-border rounded-lg border-0 bg-transparent pt-1 pb-1',
    'text-dads-gray-900 [font-family:inherit] [font-size:inherit] [font-weight:inherit]',
    'leading-[inherit] [font-style:inherit] tracking-[inherit]',
    'data-[size=sm]:min-h-9 data-[size=sm]:pr-1 data-[size=sm]:pl-1 data-[size=sm]:gap-x-1',
    'data-[size=md]:min-h-11 data-[size=md]:pr-4 data-[size=md]:pl-4 data-[size=md]:gap-x-2',
    'data-[style=outlined]:border data-[style=outlined]:border-solid',
    'data-[style=outlined]:border-dads-gray-420 data-[style=outlined]:bg-transparent',
    'data-[style=filled]:bg-dads-gray-50',
    'data-[text-weight=bold]:font-bold',
    'hover:bg-dads-gray-50 hover:underline hover:underline-offset-3',
    'data-[style=outlined]:hover:border-dads-black',
    'data-[style=filled]:hover:bg-dads-gray-100',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:bg-dads-yellow-300',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    'data-[style=filled]:focus-visible:bg-dads-gray-50',
  ].join(' '),
  openerIcon: 'dads-menu-list-box__opener-icon shrink-0 size-5',
  openerArrow: [
    'dads-menu-list-box__opener-arrow',
    'mt-1 shrink-0 size-4',
    '[[aria-expanded=true]>&]:[transform:rotate(180deg)]',
  ].join(' '),
  popup: [
    'dads-menu-list-box__popup',
    'box-border w-max max-h-[min(var(--available-height,100dvh),calc((16_+_44_*_6.5)_/_16_*_1rem))]',
    'max-w-[calc(100vw_-_1rem)] overflow-y-auto rounded-[var(--dads-radius-md)_0_0_var(--dads-radius-md)] border',
    'border-solid border-dads-gray-420 bg-dads-white py-4 px-0',
    '[box-shadow:var(--elevation-1)]',
    '[&_[data-disabled]]:text-dads-gray-600',
  ].join(' '),
};

export type MenuListBoxProps = {
  label: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  size?: 'sm' | 'md';
  appearance?: 'text' | 'outlined' | 'filled';
  fontWeight?: 'normal' | 'bold';
  align?: 'start' | 'end';
  disabled?: boolean;
};

export function MenuListBox({ label, icon, children, className = '', size = 'md', appearance = 'text', fontWeight = 'normal', align = 'start', disabled = false }: MenuListBoxProps) {
  return (
    <div className={cn(styles.root, className)}>
      <Menu modal={false}>
        <MenuTrigger
          disabled={disabled} className={styles.opener} data-size={size} data-style={appearance} data-text-weight={fontWeight}
          onPointerDown={event => {
            // Use the SDK's click-to-first-item path, not its press-and-drag menu on pointerdown.
            if (event.button === 0 && event.pointerType !== 'touch') event.preventDefault();
          }}
        >
          {icon && <span aria-hidden="true" className={styles.openerIcon}>{icon}</span>}{label}
          <svg aria-hidden="true" className={styles.openerArrow} viewBox="0 0 24 24" fill="currentColor">
            <path d="m20.5 6.6-8 8-8-8L3.1 8l9.4 9.4L21.9 8l-1.4-1.4Z" />
          </svg>
        </MenuTrigger>
        <MenuContent aria-label={label} align={align} sideOffset={0} className={styles.popup}>
          <div className={menuListStyles.root}>{children}</div>
        </MenuContent>
      </Menu>
    </div>
  );
}

export type MenuListBoxItemProps = {
  value: string;
  children: ReactNode;
  className?: string;
} & ({ href: string; onSelect?: never; disabled?: never } | { href?: never; onSelect: () => void; disabled?: boolean });

export function MenuListBoxItem({ value, children, href, onSelect, disabled = false, className }: MenuListBoxItemProps) {
  const style = menuListItemAttributes({ variant: 'box', className });
  return href !== undefined
    ? <MenuItem value={value} render={(props, state) => <a {...props} href={href} tabIndex={state.highlighted ? 0 : -1} />} {...style}>{children}</MenuItem>
    : <MenuItem value={value} disabled={disabled} onSelect={onSelect} render={(props, state) => <button {...props} type="button" tabIndex={state.highlighted ? 0 : -1} />} {...style}>{children}</MenuItem>;
}
