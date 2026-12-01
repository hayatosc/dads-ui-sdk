import { cn } from 'cn';

export const styles = {
  root: cn(
    'dads-drawer',
    'm-[unset] box-border h-dvh max-h-[unset] w-72 max-w-full [box-shadow:var(--elevation-2)]',
    'border-0 bg-dads-white p-0 font-normal text-dads-gray-800',
    'font-dads text-base/[1.7] tracking-[0.02em]',
    'data-[placement=right]:inset-s-auto data-[placement=right]:[border-inline-start:1px_solid_transparent]',
    'data-[placement=left]:inset-e-auto data-[placement=left]:[border-inline-end:1px_solid_transparent]',
    `[[open]]:grid [[open]]:[grid-template:'header'_auto_'body'_1fr/1fr]`,
    'backdrop:bg-dads-opacity-gray-100',
    'forced-colors:backdrop:bg-dads-forced-scrim',
    'data-[placement=full]:w-full',
  ),
  header: cn(
    'dads-drawer__header',
    'flex px-4 py-5 [grid-area:header]',
    '[.dads-drawer[data-placement=right]_&]:justify-end',
    '[.dads-drawer[data-placement=left]_&]:justify-start',
  ),
  body: 'dads-drawer__body [grid-area:body] overflow-auto overscroll-contain [scrollbar-gutter:stable]',
};

export const parts = {
  h2: 'sr-only',
};
