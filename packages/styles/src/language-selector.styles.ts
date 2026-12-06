import { hoverText, borderedSurface } from './presets.styles';
import { cn } from '@dads-ui/styles/dads-cn';

export const styles = {
  root: 'w-fit dads-component-defaults',
  trigger: cn(
    'box-border flex items-center text-dads-gray-900',
    'cursor-pointer gap-1 font-dads text-dads-16/dads-120 font-normal',
    'min-h-9 rounded-dads-8 border-0 bg-transparent p-1 tracking-[.02em]',
    'focus-visible:bg-dads-yellow-300',
    hoverText,
  ),
  item: cn(
    'box-border flex items-center text-dads-gray-800',
    'cursor-pointer gap-2 font-dads text-dads-16/dads-130 font-normal',
    'min-h-11 px-4 py-2.5 tracking-normal no-underline',
    'aria-[current]:bg-dads-key-100 aria-[current]:text-dads-key-1000',
    'aria-[current]:font-bold',
    hoverText,
    'focus-visible:bg-dads-yellow-300 focus-visible:dads-focus-outline-fixed',
    'focus-visible:-outline-offset-4',
    'focus-visible:dads-focus-halo-inset-6',
    'aria-[current]:focus-visible:bg-dads-key-100',
  ),
  chevron: cn('flex-none', `[button[aria-expanded='true']_&]:transform-[rotate(180deg)]`),
  label: 'dads-text-box-trim',
  menu: cn(
    'z-1 max-h-[min(18.875rem,var(--available-height))] w-max max-w-(--available-width) overflow-auto',
    borderedSurface,
    'rounded-[var(--border-radius-8)_0_0_var(--border-radius-8)] py-4 shadow-dads-1',
  ),
  list: 'm-0 list-none p-0',
  check: cn('invisible', 'flex-none', '[a[aria-current]_&]:visible'),
};
