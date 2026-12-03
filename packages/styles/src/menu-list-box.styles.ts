import { cn } from 'cn';
import { yellowFocusRing, styleHook, hoverText, trackedFont } from './presets.styles';

export const styles = {
  root: cn(
    styleHook('dads-menu-list-box'),
    'relative block w-fit text-base leading-[1.2] font-normal text-dads-gray-900',
    trackedFont,
  ),
  opener: cn(
    styleHook('dads-menu-list-box__opener'),
    'box-border flex items-center rounded-lg border-0 bg-transparent py-1',
    'font-[inherit] [font-size:inherit] [font-weight:inherit] text-dads-gray-900',
    'leading-[inherit] tracking-[inherit] [font-style:inherit]',
    'data-[size=sm]:min-h-9 data-[size=sm]:gap-x-1 data-[size=sm]:px-1',
    'data-[size=md]:min-h-11 data-[size=md]:gap-x-2 data-[size=md]:px-4',
    'data-[style=outlined]:border data-[style=outlined]:border-solid',
    'data-[style=outlined]:border-dads-gray-420 data-[style=outlined]:bg-transparent',
    'data-[style=filled]:bg-dads-gray-50',
    'data-[text-weight=bold]:font-bold',
    hoverText,
    'data-[style=outlined]:hover:border-dads-black',
    'data-[style=filled]:hover:bg-dads-gray-100',
    yellowFocusRing,
    'data-[style=filled]:focus-visible:bg-dads-gray-50',
  ),
  iconOpener: cn(
    styleHook('dads-menu-list-box__opener'),
    'flex size-11 cursor-pointer items-center justify-center',
    'rounded-sm bg-transparent text-dads-gray-900',
    'focus-visible:bg-dads-yellow-300',
  ),
  openerIcon: styleHook('dads-menu-list-box__opener-icon', 'size-5 shrink-0'),
  soleIcon: 'size-6 shrink-0',
  openerArrow: cn(
    styleHook('dads-menu-list-box__opener-arrow'),
    'mt-1 size-4 shrink-0',
    '[[aria-expanded=true]>&]:transform-[rotate(180deg)]',
  ),
  popup: cn(
    styleHook('dads-menu-list-box__popup'),
    'box-border max-h-[min(var(--available-height,100dvh),calc((16+44*6.5)/16*1rem))] w-max',
    'max-w-[calc(100vw-1rem)] overflow-y-auto',
    'rounded-[var(--dads-radius-md)_0_0_var(--dads-radius-md)] border',
    'border-solid border-dads-gray-420 bg-dads-white px-0 py-4',
    '[box-shadow:var(--elevation-1)]',
    '**:data-disabled:text-dads-gray-600',
  ),
};
