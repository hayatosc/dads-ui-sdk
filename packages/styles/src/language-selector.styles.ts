import { hoverText, borderedSurface } from './presets.styles';
import { cn } from '@dads-ui/styles/dads-cn';

export const styles = {
  root: 'w-fit dads-component-defaults',
  trigger: cn(
    'box-border flex items-center text-solid-gray-900',
    'cursor-pointer gap-1 font-sans text-std-16N-170 leading-120',
    'min-h-9 rounded-8 border-0 bg-transparent p-1',
    'focus-visible:bg-yellow-300',
    hoverText,
  ),
  item: cn(
    'box-border flex items-center text-solid-gray-800',
    'cursor-pointer gap-2 font-sans text-dns-16N-130',
    'min-h-11 px-4 py-2.5 no-underline',
    'aria-[current]:bg-key-100 aria-[current]:text-key-1000',
    'aria-[current]:font-700',
    hoverText,
    'focus-visible:bg-yellow-300 focus-visible:dads-focus-outline-fixed',
    'focus-visible:-outline-offset-4',
    'focus-visible:dads-focus-halo-inset-6',
    'aria-[current]:focus-visible:bg-key-100',
  ),
  chevron: cn('flex-none', `[button[aria-expanded='true']_&]:transform-[rotate(180deg)]`),
  label: 'dads-text-box-trim',
  menu: cn(
    'z-1 max-h-[min(18.875rem,var(--available-height))] w-max max-w-(--available-width) overflow-auto',
    borderedSurface,
    'rounded-[var(--border-radius-8)_0_0_var(--border-radius-8)] py-4 shadow-1',
  ),
  list: 'm-0 list-none p-0',
  check: cn('invisible', 'flex-none', '[a[aria-current]_&]:visible'),
};
