import { cn } from 'cn';

export const styles = {
  root: cn(
    'dads-modal-dialog',
    '@container inset-0 box-border size-auto max-h-none max-w-none border-0',
    'border-none bg-transparent px-4 py-0 text-base/[1.7] font-normal',
    'font-dads tracking-[0.02em] wrap-break-word scheme-dark',
    '[&:modal]:flex [&:modal]:flex-col [&:modal]:items-center',
    `before:block before:h-30 before:min-h-4 before:w-px before:shrink-9999`,
    `after:block after:h-30 after:min-h-4 after:w-px after:shrink-9999`,
    'backdrop:bg-dads-opacity-gray-600',
    '[&:not([data-scroll])]:scrollbar-gutter-stable',
    'data-[scroll=outer]:scrollbar-gutter-stable',
    'forced-colors:backdrop:bg-dads-forced-scrim',
  ),
  dialog: cn(
    'dads-modal-dialog__dialog',
    'box-border flex w-fit shrink-0 flex-col gap-y-3',
    'min-h-0 max-w-full min-w-[min(30rem,calc(100cqw-2rem))] rounded-lg border border-solid',
    'border-dads-black bg-dads-white [box-shadow:var(--elevation-3)]',
    'text-dads-gray-800 scheme-light',
    '[.dads-modal-dialog[data-scroll=inner]_&]:shrink',
    '[.dads-modal-dialog[data-scroll=inner]_&]:scrollbar-thin',
    String.raw`[.dads-modal-dialog[data-scroll=inner]:not(_:has(.dads-modal-dialog\_\_scroll-area))_&]:overflow-y-auto`,
    'md:gap-y-4',
  ),
  header: cn(
    'dads-modal-dialog__header',
    'flex min-w-0 shrink-0 items-start gap-x-4 px-4 pt-2 pb-0 md:px-6 md:pt-6 md:pb-0',
  ),
  heading: cn(
    'dads-modal-dialog__heading',
    'm-0 min-w-0 grow text-2xl/normal font-bold tracking-[0.02em]',
    'focus-visible:rounded-none focus-visible:shadow-none focus-visible:outline-0',
    'md:text-[1.75rem] md:leading-normal md:font-bold md:tracking-[0.01em]',
  ),
  close: cn(
    'dads-modal-dialog__close',
    'flex w-fit shrink-0 items-center gap-x-1 rounded-md border-0',
    'bg-transparent px-3 pt-1 pb-1.5 text-base font-normal text-dads-gray-800',
    'touch-manipulation font-dads leading-none tracking-[0.02em]',
    'hover:bg-dads-gray-50 hover:underline hover:underline-offset-3',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:bg-dads-yellow-300',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
  ),
  closeIcon: cn(
    'dads-modal-dialog__close-icon',
    'mt-0.5 size-6 shrink-0 text-dads-black',
    'forced-colors:text-current',
  ),
  body: 'dads-modal-dialog__body shrink-0 min-w-0 pt-0 pb-8 px-4 md:pt-0 md:pb-8 md:px-6',
  actions: 'dads-modal-dialog__actions shrink-0 min-w-0 pt-0 pb-4 px-4 md:pt-0 md:pb-6 md:px-6',
  scrollArea: cn(
    'dads-modal-dialog__scroll-area',
    'flex scrollbar-thin flex-col gap-y-3 overflow-y-auto',
    'not-first:-mt-1',
    'not-first:[border-top:1px_solid_var(--color-neutral-solid-gray-600)]',
    'not-last:mb-1',
    'not-last:[border-bottom:1px_solid_var(--color-neutral-solid-gray-600)]',
    'md:gap-y-4',
    'md:not-first:mt-2',
    'md:not-last:mb-2',
  ),
};

export const parts = {
  root: cn(
    'dads-native-modal',
    '[body:has(&:modal)]:scrollbar-gutter-stable [body:has(&:modal)]:overflow-auto [html:has(&:modal)]:scrollbar-gutter-auto [html:has(&:modal)]:overflow-clip',
  ),
};
