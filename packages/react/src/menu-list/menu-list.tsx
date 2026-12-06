'use client';

import { cn } from '@dads-ui/styles/dads-cn';
import { useId, useState } from 'react';
import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import { menuListStyles } from '@dads-ui/styles/menu-list';
export { menuListStyles } from '@dads-ui/styles/menu-list';
import '@dads-ui/styles/theme.css';

export type MenuListProps = ComponentProps<'ul'> & { indent?: number };

export function MenuList({ indent = 0, style, className = '', ...props }: MenuListProps) {
  const listStyle: CSSProperties & { '--menu-list-indentation': number } = {
    ...style,
    '--menu-list-indentation': indent,
  };
  return <ul {...props} className={cn(menuListStyles.root, className)} style={listStyle} />;
}

type MenuListItemStyle = {
  variant?: 'standard' | 'box';
  size?: 'regular' | 'small';
  className?: string | undefined;
};

export function menuListItemAttributes({
  variant = 'standard',
  size = 'regular',
  className = '',
}: MenuListItemStyle) {
  return { className: cn(menuListStyles.item, className), 'data-type': variant, 'data-size': size };
}

export type MenuListLinkProps = ComponentProps<'a'> & MenuListItemStyle & { href: string };
export function MenuListLink({
  variant = 'standard',
  size = 'regular',
  className,
  ...props
}: MenuListLinkProps) {
  const current = props['aria-current'];
  return (
    <a
      {...props}
      {...menuListItemAttributes({ variant, size, className })}
      data-current={current && current !== 'false' ? '' : undefined}
    />
  );
}

export type MenuListButtonProps = Omit<ComponentProps<'button'>, 'type'> & MenuListItemStyle;
export function MenuListButton({
  variant = 'standard',
  size = 'regular',
  className,
  ...props
}: MenuListButtonProps) {
  return (
    <button {...props} type="button" {...menuListItemAttributes({ variant, size, className })} />
  );
}

export function MenuListDisclosure({
  label,
  children,
  className,
  defaultExpanded = false,
  variant = 'standard',
  size = 'regular',
  indent = 1,
}: MenuListItemStyle & {
  label: ReactNode;
  children: ReactNode;
  defaultExpanded?: boolean;
  indent?: number;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const id = useId();
  return (
    <li>
      <MenuListButton
        className={className}
        variant={variant}
        size={size}
        aria-controls={id}
        aria-expanded={expanded}
        data-expanded={expanded ? '' : undefined}
        onClick={() => setExpanded(!expanded)}
      >
        <span className={menuListStyles.label}>{label}</span>
        <svg
          className={menuListStyles.endIcon}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12.5 17.1 3.5 8l1-1 8 8 8-8 1 1-9 9.1Z" />
        </svg>
      </MenuListButton>
      <MenuList hidden={!expanded} id={id} indent={indent}>
        {children}
      </MenuList>
    </li>
  );
}
