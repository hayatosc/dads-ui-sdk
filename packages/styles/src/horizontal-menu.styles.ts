import { cn } from 'cn';
import {
  focusOutline,
  focusHalo,
  focusSurface,
  styleHook,
  inheritedControlFont,
} from './presets.styles';

export const styles = {
  root: cn(
    styleHook('dads-horizontal-menu'),
    'm-0 flex flex-wrap items-stretch p-0 [border-bottom:1px_solid_var(--color-neutral-solid-gray-420)]',
    'list-none text-base leading-[1.3] font-bold text-dads-gray-900',
    'font-dads tracking-normal',
  ),
  item: styleHook('dads-horizontal-menu__item', 'relative flex items-stretch'),
  itemInner: cn(
    styleHook('dads-horizontal-menu__item-inner'),
    'relative box-border flex min-h-16 items-center gap-1 border-0 bg-transparent px-5 py-4',
    inheritedControlFont,
    'cursor-pointer text-inherit no-underline',
    'hover:bg-dads-gray-50',
    'dads-hover-after:absolute dads-hover-after:inset-x-0 dads-hover-after:bottom-0',
    'dads-hover-after:dads-content-empty dads-hover-after:[border-bottom:2px_solid_var(--color-neutral-black)]',
    'aria-[current]:bg-dads-white aria-[current]:text-dads-key-1000',
    'dads-current-after:absolute dads-current-after:inset-e-0 dads-current-after:bottom-0',
    'dads-current-after:inset-s-0 dads-current-after:dads-content-empty dads-current-after:[border-bottom:4px_solid_var(--color-key-900)]',
    'dads-current-hover:text-dads-key-900 dads-current-hover:underline',
    'dads-current-hover:decoration-1 dads-current-hover:underline-offset-3',
    focusOutline,
    focusSurface,
    focusHalo,
    'aria-[current]:focus-visible:bg-dads-white',
  ),
  frontIcon: styleHook('dads-horizontal-menu__front-icon', 'size-6 shrink-0'),
  chevron: cn(
    styleHook('dads-horizontal-menu__chevron'),
    'mt-1 box-content size-4 shrink-0',
    String.raw`[.dads-horizontal-menu\_\_item-inner[aria-expanded=true]_&]:transform-[rotate(180deg)]`,
  ),
  panel: cn(
    styleHook('dads-horizontal-menu__panel'),
    'z-1 max-h-(--available-height) w-max max-w-(--available-width) min-w-[min(12rem,var(--available-width))]',
    'overflow-auto border border-solid bg-dads-white py-2 text-dads-gray-800',
    'rounded-lg border-dads-gray-420',
    '[&_ul]:m-0 [&_ul]:list-none [&_ul]:p-0',
  ),
  sublink: cn(
    styleHook('dads-horizontal-menu__sublink'),
    'flex min-h-11 items-center gap-2 px-4 py-2 font-dads text-inherit',
    'text-base leading-[1.3] font-normal no-underline',
    'aria-[current]:bg-dads-key-100 aria-[current]:text-dads-key-1000',
    'aria-[current]:font-bold',
    'hover:bg-dads-gray-50 hover:underline',
    'focus-visible:-outline-offset-4',
  ),
};
