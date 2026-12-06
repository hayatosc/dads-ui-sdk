import { cn } from '@dads-ui/styles/dads-cn';

export const styles = {
  root: cn(
    'dads-component-defaults',
    'm-[unset] box-border h-dvh max-h-[unset] w-72 max-w-full [box-shadow:var(--elevation-2)]',
    'border-0 bg-white p-0 font-sans text-std-16N-170 text-solid-gray-800',
    'data-[placement=right]:inset-s-auto data-[placement=right]:[border-inline-start:1px_solid_transparent]',
    'data-[placement=left]:inset-e-auto data-[placement=left]:[border-inline-end:1px_solid_transparent]',
    `[[open]]:grid [[open]]:[grid-template:'header'_auto_'body'_1fr/1fr]`,
    'backdrop:bg-black/10',
    'forced-colors:backdrop:bg-dads-forced-scrim',
    'data-[placement=full]:w-full',
  ),
  header: cn(
    'flex px-4 py-5 [grid-area:header]',
    '[:is(dialog,[role=dialog])[data-placement=right]_&]:justify-end',
    '[:is(dialog,[role=dialog])[data-placement=left]_&]:justify-start',
  ),
  body: 'scrollbar-gutter-stable overflow-auto overscroll-contain [grid-area:body]',
};

export const parts = {
  h2: 'sr-only',
};
