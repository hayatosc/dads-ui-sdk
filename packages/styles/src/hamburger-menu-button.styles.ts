import { cn } from 'cn';
import { yellowFocusRing, styleHook, hoverText, trackedFont } from './presets.styles';

export const styles = {
  root: cn(
    styleHook('dads-hamburger-menu-button'),
    'flex w-fit items-center gap-x-1 rounded-md border-0 bg-transparent pt-1',
    'px-3 pb-1.5 text-base font-normal text-dads-gray-800',
    'leading-none',
    'min-h-9 touch-manipulation',
    trackedFont,
    hoverText,
    yellowFocusRing,
  ),
  icon: cn(
    styleHook('dads-hamburger-menu-button__icon'),
    'mt-0.5 size-6 shrink-0 text-dads-black',
    'forced-colors:text-current',
  ),
  hamburgerMenuIconButton: cn(
    styleHook('dads-hamburger-menu-icon-button'),
    'w-fit rounded-sm border-0 bg-transparent p-0 text-dads-black',
    'flex min-h-11 min-w-11 touch-manipulation flex-col items-center justify-center',
    'font-dads text-[0.6875rem] leading-[1.2] font-bold',
    'hover:bg-dads-gray-50 hover:[outline:1px_solid]',
    yellowFocusRing,
  ),
  hamburgerMenuIconButtonIcon: styleHook('dads-hamburger-menu-icon-button__icon', 'h-7 w-11'),
};
