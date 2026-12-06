import { cn } from '@dads-ui/styles/dads-cn';
import { yellowFocusRing, hoverText } from './presets.styles';

export const styles = {
  root: cn(
    'dads-component-defaults',
    'flex w-fit items-center gap-x-1 rounded-6 border-0 bg-transparent px-3 py-1.5',
    'font-sans text-oln-16N-100 text-solid-gray-800',
    'min-h-9 touch-manipulation',
    hoverText,
    yellowFocusRing,
  ),
  icon: cn('size-6 shrink-0 text-black', 'forced-colors:text-current'),
  label: 'dads-text-box-trim',
  hamburgerMenuIconButton: cn(
    'dads-component-defaults',
    'w-fit rounded-4 border-0 bg-transparent p-0 text-black',
    'flex min-h-11 min-w-11 touch-manipulation flex-col items-center justify-center',
    'font-sans text-[0.6875rem] leading-120 font-700',
    'hover:bg-solid-gray-50 hover:[outline:1px_solid]',
    yellowFocusRing,
  ),
  hamburgerMenuIconButtonIcon: 'h-7 w-11',
};
