import { trackedFont } from './presets.styles';
import { cn } from '@dads-ui/styles/dads-cn';

export const styles = {
  root: cn(
    'dads-component-defaults',
    'm-[unset] box-border h-dvh max-h-[unset] w-72 max-w-full dads-elevation-2',
    'border-0 bg-dads-white p-0 font-normal text-dads-gray-800',
    trackedFont,
    'text-base/[1.7]',
    'data-[placement=right]:inset-s-auto data-[placement=right]:dads-border-s-clear',
    'data-[placement=left]:inset-e-auto data-[placement=left]:dads-border-e-clear',
    `[[open]]:grid [[open]]:[grid-template:'header'_auto_'body'_1fr/1fr]`,
    'backdrop:bg-dads-opacity-gray-100',
    'forced-colors:backdrop:bg-dads-forced-scrim',
    'data-[placement=full]:w-full',
  ),
  header: cn(
    'flex px-4 py-5 dads-area-header',
    '[:is(dialog,[role=dialog])[data-placement=right]_&]:justify-end',
    '[:is(dialog,[role=dialog])[data-placement=left]_&]:justify-start',
  ),
  body: 'scrollbar-gutter-stable overflow-auto overscroll-contain dads-area-body',
};

export const parts = {
  h2: 'sr-only',
};
