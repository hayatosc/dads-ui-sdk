import { cn } from '@dads-ui/styles/dads-cn';
import { yellowFocusRing, hoverText, trackedFont } from './presets.styles';

export const styles = {
  root: cn(
    'dads-component-defaults',
    'flex w-fit items-center gap-x-1 rounded-dads-6 border-0 bg-transparent px-3 py-1.5',
    'text-base font-normal text-dads-gray-800',
    'leading-none',
    'min-h-9 touch-manipulation',
    trackedFont,
    hoverText,
    yellowFocusRing,
  ),
  icon: cn('size-6 shrink-0 text-dads-black', 'forced-colors:text-current'),
  label: 'dads-text-box-trim',
  hamburgerMenuIconButton: cn(
    'dads-component-defaults',
    'w-fit rounded-dads-4 border-0 bg-transparent p-0 text-dads-black',
    'flex min-h-11 min-w-11 touch-manipulation flex-col items-center justify-center',
    'font-dads text-[0.6875rem] leading-dads-120 font-bold',
    'hover:bg-dads-gray-50 hover:[outline:1px_solid]',
    yellowFocusRing,
  ),
  hamburgerMenuIconButtonIcon: 'h-7 w-11',
};
