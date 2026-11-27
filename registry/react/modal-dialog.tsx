'use client';

import { cn } from 'cn';
import { useId, useLayoutEffect, useRef } from 'react';
import type { ComponentPropsWithoutRef, ReactNode, RefObject } from 'react';
import './dads-theme.css';

const styles = {
  root: [
    'dads-modal-dialog',
    'inset-0 box-border @container w-auto h-auto max-w-none max-h-none border-0',
    'border-none bg-transparent py-0 px-4 font-normal text-base leading-[1.7]',
    'font-dads tracking-[0.02em] wrap-break-word [color-scheme:dark]',
    '[&:modal]:flex [&:modal]:flex-col [&:modal]:items-center',
    `before:block before:shrink-[9999] before:w-px before:h-30 before:min-h-4 before:content-['']`,
    `after:block after:shrink-[9999] after:w-px after:h-30 after:min-h-4 after:content-['']`,
    '[&::backdrop]:bg-dads-opacity-gray-600',
    '[&:not([data-scroll])]:[scrollbar-gutter:stable]',
    'data-[scroll=outer]:[scrollbar-gutter:stable]',
    'forced-colors:[&::backdrop]:bg-[#000b]',
  ].join(' '),
  dialog: [
    'dads-modal-dialog__dialog',
    'flex flex-col gap-y-3 shrink-0 box-border w-fit',
    'min-w-[min(30rem,calc(100cqw_-_2rem))] max-w-full min-h-0 rounded-lg border border-solid',
    'border-dads-black bg-dads-white [box-shadow:var(--elevation-3)]',
    'text-dads-gray-800 [color-scheme:light]',
    '[.dads-modal-dialog[data-scroll=inner]_&]:shrink',
    '[.dads-modal-dialog[data-scroll=inner]_&]:[scrollbar-width:thin]',
    String.raw`[.dads-modal-dialog[data-scroll=inner]:not(_:has(.dads-modal-dialog\_\_scroll-area)_)_&]:overflow-y-auto`,
    'md:gap-y-4',
  ].join(' '),
  header: 'dads-modal-dialog__header flex items-start shrink-0 gap-x-4 min-w-0 pt-2 pb-0 px-4 md:pt-6 md:pb-0 md:px-6',
  heading: [
    'dads-modal-dialog__heading',
    'm-0 grow min-w-0 font-bold text-2xl leading-normal tracking-[0.02em]',
    'focus-visible:outline-0 focus-visible:rounded-none focus-visible:shadow-none',
    'md:font-bold md:text-[1.75rem] md:leading-normal md:tracking-[0.01em]',
  ].join(' '),
  close: [
    'dads-modal-dialog__close',
    'flex items-center shrink-0 gap-x-1 w-fit border-0 rounded-md',
    'bg-transparent pt-1 pb-1.5 px-3 text-dads-gray-800 font-normal text-base',
    'leading-none font-dads tracking-[0.02em] touch-manipulation',
    'hover:bg-dads-gray-50 hover:underline hover:underline-offset-3',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:bg-dads-yellow-300',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
  ].join(' '),
  closeIcon: [
    'dads-modal-dialog__close-icon',
    'mt-0.5 size-6 shrink-0 text-dads-black',
    'forced-colors:text-current',
  ].join(' '),
  body: 'dads-modal-dialog__body shrink-0 min-w-0 pt-0 pb-8 px-4 md:pt-0 md:pb-8 md:px-6',
  actions: 'dads-modal-dialog__actions shrink-0 min-w-0 pt-0 pb-4 px-4 md:pt-0 md:pb-6 md:px-6',
  scrollArea: [
    'dads-modal-dialog__scroll-area',
    'flex flex-col gap-y-3 overflow-y-auto [scrollbar-width:thin]',
    '[&:not(:first-child)]:-mt-1',
    '[&:not(:first-child)]:[border-top:1px_solid_var(--color-neutral-solid-gray-600)]',
    '[&:not(:last-child)]:mb-1',
    '[&:not(:last-child)]:[border-bottom:1px_solid_var(--color-neutral-solid-gray-600)]',
    'md:gap-y-4',
    'md:[&:not(:first-child)]:mt-2',
    'md:[&:not(:last-child)]:mb-2',
  ].join(' '),
};

export type NativeModalProps = Omit<ComponentPropsWithoutRef<'dialog'>, 'open' | 'onClose' | 'onCancel'> & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialFocus?: RefObject<HTMLElement | null>;
};

/** The native top layer owns inertness and returns focus to the invoker on close. */
export function NativeModal({ open, onOpenChange, initialFocus, className = '', ...props }: NativeModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    dialog.showModal();
    initialFocus?.current?.focus();
    return () => dialog.close();
  }, [open, initialFocus]);
  return <dialog {...props} ref={ref} className={cn('dads-native-modal [html:has(&:modal)]:overflow-clip [html:has(&:modal)]:[scrollbar-gutter:auto] [body:has(&:modal)]:overflow-auto [body:has(&:modal)]:[scrollbar-gutter:stable]', className)}
    onCancel={(event) => {
      if (event.target !== event.currentTarget) return;
      event.preventDefault();
      onOpenChange(false);
    }}
    onClose={(event) => { if (event.target === event.currentTarget && open && !event.currentTarget.open) onOpenChange(false); }} />;
}

export type ModalDialogProps = Omit<NativeModalProps, 'title' | 'initialFocus'> & {
  title: ReactNode;
  actions?: ReactNode;
  scroll?: 'inner' | 'outer';
  closeLabel?: string;
};

export function ModalDialog({ title, actions, children, className = '', scroll = 'outer', closeLabel = '閉じる', onOpenChange, ...props }: ModalDialogProps) {
  const titleId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const body = <div className={styles.body}>{children}</div>;
  return (
    <NativeModal {...props} onOpenChange={onOpenChange} initialFocus={heading} aria-labelledby={titleId} data-scroll={scroll} className={cn(styles.root, className)}>
      <div className={styles.dialog}>
        <div className={styles.header}>
          <h2 className={styles.heading} tabIndex={-1} id={titleId} ref={heading}>{title}</h2>
          <button className={styles.close} type="button" onClick={() => onOpenChange(false)}>
            <svg className={styles.closeIcon} viewBox="0 0 120 120" fill="currentColor" aria-hidden="true">
              <path d="M32 95L25 88L53 60L25 32L32 25L60 53L88 25L95 32L67 60L95 88L88 95L60 67L32 95Z" />
            </svg>{closeLabel}
          </button>
        </div>
        {scroll === 'inner' ? <div className={styles.scrollArea}>{body}</div> : body}
        {actions != null && typeof actions !== 'boolean' && <div className={styles.actions}>{actions}</div>}
      </div>
    </NativeModal>
  );
}
