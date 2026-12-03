import { hoverText, borderedSurface } from './presets.styles';
import { cn } from 'cn';

export const styles = {
  root: 'w-fit dads-component-defaults',
  trigger: cn(
    'box-border flex items-center text-dads-gray-900',
    'cursor-pointer gap-1 font-dads text-base leading-[1.2] font-normal',
    'min-h-9 rounded-lg border-0 bg-transparent p-1 tracking-[.02em]',
    'focus-visible:bg-dads-yellow-300',
    hoverText,
  ),
  item: cn(
    'box-border flex items-center text-dads-gray-800',
    'cursor-pointer gap-2 font-dads text-base leading-[1.3] font-normal',
    'min-h-11 px-4 py-2.5 tracking-normal no-underline',
    'aria-[current]:bg-dads-key-100 aria-[current]:text-dads-key-1000',
    'aria-[current]:font-bold',
    hoverText,
    'focus-visible:bg-dads-yellow-300 focus-visible:[outline:4px_solid_var(--color-neutral-black)]',
    'focus-visible:-outline-offset-4',
    'focus-visible:[box-shadow:inset_0_0_0_6px_var(--color-primitive-yellow-300)]',
    'aria-[current]:focus-visible:bg-dads-key-100',
  ),
  chevron: cn('mt-1 flex-none', `[button[aria-expanded='true']_&]:transform-[rotate(180deg)]`),
  menu: cn(
    'z-1 max-h-[min(18.875rem,var(--available-height))] w-max max-w-(--available-width) overflow-auto',
    borderedSurface,
    'rounded-[var(--dads-radius-md)_0_0_var(--dads-radius-md)] py-4 [box-shadow:var(--elevation-1)]',
  ),
  list: 'm-0 list-none p-0',
  check: cn('invisible', 'flex-none', '[a[aria-current]_&]:visible'),
};
