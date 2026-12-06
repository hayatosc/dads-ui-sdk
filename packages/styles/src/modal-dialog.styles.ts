import { cn } from '@dads-ui/styles/dads-cn';
import { yellowFocusRing, hoverText } from './presets.styles';

export const styles = {
  root: cn(
    'dads-component-defaults',
    '@container inset-0 box-border size-auto max-h-none max-w-none border-0',
    'border-none bg-transparent px-4 py-0 font-sans text-std-16N-170',
    'wrap-break-word scheme-dark',
    '[&:modal]:flex [&:modal]:flex-col [&:modal]:items-center',
    `before:block before:h-30 before:min-h-4 before:w-px before:shrink-9999`,
    `after:block after:h-30 after:min-h-4 after:w-px after:shrink-9999`,
    'backdrop:bg-black/60',
    '[&:not([data-scroll])]:scrollbar-gutter-stable',
    'data-[scroll=outer]:scrollbar-gutter-stable',
    'forced-colors:backdrop:bg-dads-forced-scrim',
  ),
  dialog: cn(
    'box-border flex w-fit shrink-0 flex-col gap-y-3',
    'min-h-0 max-w-full min-w-[min(30rem,calc(100cqw-2rem))] rounded-8 border border-solid',
    'border-black bg-white [box-shadow:var(--elevation-3)]',
    'text-solid-gray-800 scheme-light',
    '[dialog[data-scroll=inner]_&]:shrink',
    '[dialog[data-scroll=inner]_&]:scrollbar-thin',
    'md:gap-y-4',
  ),
  header: cn('flex min-w-0 shrink-0 items-start gap-x-4 px-4 pt-2 pb-0 md:px-6 md:pt-6 md:pb-0'),
  heading: cn(
    'm-0 min-w-0 grow text-std-24B-150',
    'focus-visible:rounded-none focus-visible:shadow-none focus-visible:outline-0',
    'md:text-std-28B-150',
  ),
  close: cn(
    'flex w-fit shrink-0 items-center gap-x-1 rounded-6 border-0',
    'bg-transparent px-3 py-1.5 font-sans text-oln-16N-100 text-solid-gray-800',
    'touch-manipulation',
    hoverText,
    yellowFocusRing,
  ),
  closeIcon: cn('size-6 shrink-0 text-black', 'forced-colors:text-current'),
  closeLabel: 'dads-text-box-trim',
  body: 'min-w-0 shrink-0 px-4 pt-0 pb-8 md:px-6 md:pt-0 md:pb-8',
  actions: 'min-w-0 shrink-0 px-4 pt-0 pb-4 md:px-6 md:pt-0 md:pb-6',
  scrollArea: cn(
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
    'dads-component-defaults',
    '[body:has(&:modal)]:scrollbar-gutter-stable [body:has(&:modal)]:overflow-auto [html:has(&:modal)]:scrollbar-gutter-auto [html:has(&:modal)]:overflow-clip',
  ),
};
