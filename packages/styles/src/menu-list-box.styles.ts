import { cn } from '@dads-ui/styles/dads-cn';
import { yellowFocusRing, hoverText } from './presets.styles';

export const styles = {
  root: cn(
    'dads-component-defaults',
    'relative block w-fit font-sans text-std-16N-170 leading-120 text-solid-gray-900',
  ),
  opener: cn(
    'box-border flex items-center rounded-8 border-0 bg-transparent py-1',
    'font-[inherit] [font-size:inherit] [font-weight:inherit] text-solid-gray-900',
    'leading-[inherit] tracking-[inherit] [font-style:inherit]',
    'data-[size=sm]:min-h-9 data-[size=sm]:gap-x-1 data-[size=sm]:px-1',
    'data-[size=md]:min-h-11 data-[size=md]:gap-x-2 data-[size=md]:px-4',
    'data-[style=outlined]:border data-[style=outlined]:border-solid',
    'data-[style=outlined]:border-solid-gray-420 data-[style=outlined]:bg-transparent',
    'data-[style=filled]:bg-solid-gray-50',
    'data-[text-weight=bold]:font-700',
    hoverText,
    'data-[style=outlined]:hover:border-black',
    'data-[style=filled]:hover:bg-solid-gray-100',
    yellowFocusRing,
    'data-[style=filled]:focus-visible:bg-solid-gray-50',
  ),
  iconOpener: cn(
    'flex size-11 cursor-pointer items-center justify-center',
    'rounded-4 bg-transparent text-solid-gray-900',
    'focus-visible:bg-yellow-300',
  ),
  openerIcon: 'size-5 shrink-0',
  soleIcon: 'size-6 shrink-0',
  label: 'dads-text-box-trim',
  openerArrow: cn('size-4 shrink-0', '[[aria-expanded=true]>&]:transform-[rotate(180deg)]'),
  popup: cn(
    'box-border max-h-[min(var(--available-height,100dvh),calc((16+44*6.5)/16*1rem))] w-max',
    'max-w-[calc(100vw-1rem)] overflow-y-auto',
    'rounded-[var(--border-radius-8)_0_0_var(--border-radius-8)] border',
    'border-solid border-solid-gray-420 bg-white px-0 py-4',
    'shadow-1',
    '**:data-disabled:text-solid-gray-600',
  ),
};
