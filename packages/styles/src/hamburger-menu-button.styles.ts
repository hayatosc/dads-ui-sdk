import { cn } from 'cn';

export const styles = {
  root: cn(
    'dads-hamburger-menu-button',
    'flex w-fit items-center gap-x-1 rounded-md border-0 bg-transparent pt-1',
    'px-3 pb-1.5 text-base leading-none font-normal text-dads-gray-800',
    'min-h-9 touch-manipulation font-dads tracking-[0.02em]',
    'hover:bg-dads-gray-50 hover:underline hover:underline-offset-3',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:bg-dads-yellow-300',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
  ),
  icon: cn(
    'dads-hamburger-menu-button__icon',
    'mt-0.5 size-6 shrink-0 text-dads-black',
    'forced-colors:text-current',
  ),
  hamburgerMenuIconButton: cn(
    'dads-hamburger-menu-icon-button',
    'w-fit rounded-sm border-0 bg-transparent p-0 text-dads-black',
    'flex min-h-11 min-w-11 touch-manipulation flex-col items-center justify-center',
    'font-dads text-[0.6875rem] leading-[1.2] font-bold',
    'hover:bg-dads-gray-50 hover:[outline:1px_solid]',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:bg-dads-yellow-300',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
  ),
  hamburgerMenuIconButtonIcon: 'dads-hamburger-menu-icon-button__icon w-11 h-7',
};
