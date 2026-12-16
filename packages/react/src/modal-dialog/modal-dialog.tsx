'use client';

import { cn } from '@dads-ui/styles/dads-cn';
import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { ComponentPropsWithoutRef, ReactNode, RefObject } from 'react';
import { styles, parts } from '@dads-ui/styles/modal-dialog';
import '@dads-ui/styles/theme.css';

export type NativeModalProps = Omit<
  ComponentPropsWithoutRef<'dialog'>,
  'open' | 'onClose' | 'onCancel'
> & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialFocus?: RefObject<HTMLElement | null>;
};

/** The native top layer owns inertness and returns focus to the invoker on close. */
export function NativeModal({
  open,
  onOpenChange,
  initialFocus,
  className = '',
  ...props
}: NativeModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  // A dialog form or the browser can close it natively; an owner that keeps it open reopens it.
  const [nativeCloses, setNativeCloses] = useState(0);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    dialog.showModal();
    initialFocus?.current?.focus();
    return () => dialog.close();
  }, [open, initialFocus, nativeCloses]);
  return (
    <dialog
      {...props}
      ref={ref}
      className={cn(parts.root, className)}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onOpenChange(false);
      }}
      onClose={(event) => {
        if (event.target === event.currentTarget && open && !event.currentTarget.open) {
          setNativeCloses((count) => count + 1);
          onOpenChange(false);
        }
      }}
    />
  );
}

export type ModalDialogProps = Omit<NativeModalProps, 'title' | 'initialFocus'> & {
  title: ReactNode;
  actions?: ReactNode;
  scroll?: 'inner' | 'outer';
  closeLabel?: string;
};

export function ModalDialog({
  title,
  actions,
  children,
  className = '',
  scroll = 'outer',
  closeLabel = '閉じる',
  onOpenChange,
  ...props
}: ModalDialogProps) {
  const titleId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const body = <div className={styles.body}>{children}</div>;
  return (
    <NativeModal
      {...props}
      onOpenChange={onOpenChange}
      initialFocus={heading}
      aria-labelledby={titleId}
      data-scroll={scroll}
      className={cn(styles.root, className)}
    >
      <div className={styles.dialog}>
        <div className={styles.header}>
          <h2 className={styles.heading} tabIndex={-1} id={titleId} ref={heading}>
            {title}
          </h2>
          <button className={styles.close} type="button" onClick={() => onOpenChange(false)}>
            <svg
              className={styles.closeIcon}
              viewBox="0 0 120 120"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M32 95L25 88L53 60L25 32L32 25L60 53L88 25L95 32L67 60L95 88L88 95L60 67L32 95Z" />
            </svg>
            <span className={styles.closeLabel}>{closeLabel}</span>
          </button>
        </div>
        {scroll === 'inner' ? <div className={styles.scrollArea}>{body}</div> : body}
        {actions != null && typeof actions !== 'boolean' && (
          <div className={styles.actions}>{actions}</div>
        )}
      </div>
    </NativeModal>
  );
}
