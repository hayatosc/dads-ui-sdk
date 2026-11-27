export const styles = {
  root: [
    'dads-hamburger-menu-button',
    'flex items-center gap-x-1 w-fit border-0 rounded-md bg-transparent pt-1',
    'pb-1.5 px-3 text-dads-gray-800 font-normal text-base leading-none',
    'font-dads tracking-[0.02em] touch-manipulation min-h-9',
    'hover:bg-dads-gray-50 hover:underline hover:underline-offset-3',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:bg-dads-yellow-300',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
  ].join(' '),
  icon: [
    'dads-hamburger-menu-button__icon',
    'mt-0.5 size-6 shrink-0 text-dads-black',
    'forced-colors:text-current',
  ].join(' '),
  hamburgerMenuIconButton: [
    'dads-hamburger-menu-icon-button',
    'w-fit border-0 rounded-sm bg-transparent p-0 text-dads-black',
    'touch-manipulation flex flex-col justify-center items-center min-w-11 min-h-11',
    'font-dads text-[0.6875rem] font-bold leading-[1.2]',
    'hover:[outline:1px_solid] hover:bg-dads-gray-50',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:bg-dads-yellow-300',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
  ].join(' '),
  hamburgerMenuIconButtonIcon: 'dads-hamburger-menu-icon-button__icon w-11 h-7',
};
