'use client';

import { cn } from '@dads-ui/styles/dads-cn';
import { useId } from 'react';
import { HamburgerMenuButton } from '../hamburger-menu-button';
import { NativeModal } from '../modal-dialog';
import type { NativeModalProps } from '../modal-dialog';
import { styles, parts } from '@dads-ui/styles/drawer';
import '@dads-ui/styles/theme.css';

export type DrawerProps = Omit<NativeModalProps, 'initialFocus'> & {
  title: string;
  placement?: 'left' | 'right' | 'full';
  closeLabel?: string;
};

export function Drawer({
  title,
  closeLabel = '閉じる',
  placement = 'right',
  className = '',
  children,
  onOpenChange,
  id,
  ...props
}: DrawerProps) {
  const titleId = useId();
  return (
    <NativeModal
      {...props}
      id={id}
      aria-labelledby={titleId}
      className={cn(styles.root, className)}
      data-placement={placement}
      onOpenChange={onOpenChange}
    >
      <h2 className={parts.h2} id={titleId}>
        {title}
      </h2>
      <div className={styles.header}>
        <HamburgerMenuButton
          expanded
          closeLabel={closeLabel}
          aria-controls={id}
          onClick={() => onOpenChange(false)}
        />
      </div>
      <div className={styles.body}>{children}</div>
    </NativeModal>
  );
}
