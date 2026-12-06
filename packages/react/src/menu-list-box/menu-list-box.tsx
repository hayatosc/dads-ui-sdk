'use client';

import { cn } from '@dads-ui/styles/dads-cn';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@ui-sdk/react/menu';
import type { ReactNode } from 'react';
import { menuListItemAttributes, menuListStyles } from '../menu-list';
import { styles } from '@dads-ui/styles/menu-list-box';
import '@dads-ui/styles/theme.css';

export type MenuListBoxProps = {
  label: string;
  icon?: ReactNode;
  iconOnly?: boolean;
  children: ReactNode;
  className?: string;
  size?: 'sm' | 'md';
  appearance?: 'text' | 'outlined' | 'filled';
  fontWeight?: 'normal' | 'bold';
  align?: 'start' | 'end';
  disabled?: boolean;
};

export function MenuListBox({
  label,
  icon,
  iconOnly = false,
  children,
  className = '',
  size = 'md',
  appearance = 'text',
  fontWeight = 'normal',
  align = 'start',
  disabled = false,
}: MenuListBoxProps) {
  const showIconOnly = iconOnly && !!icon;
  return (
    <div className={cn(styles.root, className)}>
      <Menu modal={false}>
        <MenuTrigger
          disabled={disabled}
          className={showIconOnly ? styles.iconOpener : styles.opener}
          aria-label={showIconOnly ? label : undefined}
          data-size={size}
          data-style={appearance}
          data-text-weight={fontWeight}
          onPointerDown={(event) => {
            // Use the SDK's click-to-first-item path, not its press-and-drag menu on pointerdown.
            if (event.button === 0 && event.pointerType !== 'touch') event.preventDefault();
          }}
        >
          {icon && (
            <span aria-hidden="true" className={showIconOnly ? styles.soleIcon : styles.openerIcon}>
              {icon}
            </span>
          )}
          {!showIconOnly && (
            <>
              <span className={styles.label}>{label}</span>
              <svg
                aria-hidden="true"
                className={styles.openerArrow}
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="m20.5 6.6-8 8-8-8L3.1 8l9.4 9.4L21.9 8l-1.4-1.4Z" />
              </svg>
            </>
          )}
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
} & (
  | { href: string; onSelect?: never; disabled?: never }
  | { href?: never; onSelect: () => void; disabled?: boolean }
);

export function MenuListBoxItem({
  value,
  children,
  href,
  onSelect,
  disabled = false,
  className,
}: MenuListBoxItemProps) {
  const style = menuListItemAttributes({ variant: 'box', className });
  return href !== undefined ? (
    <MenuItem
      value={value}
      render={(props, state) => <a {...props} href={href} tabIndex={state.highlighted ? 0 : -1} />}
      {...style}
    >
      {children}
    </MenuItem>
  ) : (
    <MenuItem
      value={value}
      disabled={disabled}
      onSelect={onSelect}
      render={(props, state) => (
        <button {...props} type="button" tabIndex={state.highlighted ? 0 : -1} />
      )}
      {...style}
    >
      {children}
    </MenuItem>
  );
}
