import { cn } from 'cn';
import {
  focusOutline,
  focusHalo,
  focusSurface,
  styleHook,
  trackedFont,
  inheritedControlFont,
} from './presets.styles';

export const styles = {
  link: cn(
    styleHook('dads-toc__link'),
    '[&:any-link]:text-inherit [&:any-link]:underline [&:any-link]:decoration-1',
    '[&:any-link]:underline-offset-3',
    'hover:decoration-3',
    'active:decoration-1',
    focusOutline,
    focusSurface,
    focusHalo,
  ),
  root: cn(
    styleHook('dads-toc'),
    'w-fit text-base/[1.7] font-normal text-dads-gray-800',
    trackedFont,
    'data-border:pe-6 data-border:pt-3 data-border:[border:1px_var(--color-neutral-solid-gray-420)]',
    'data-border:ps-5 data-border:pb-6',
    'data-[border=dotted]:border-dotted',
    'data-[border=solid]:border-solid',
    '[&>.dads-list:has(.dads-list)]:list-none [&>.dads-list:has(.dads-list)]:ps-0',
    '[&>.dads-list:has(.dads-list)]:font-bold',
    '[&>.dads-list_.dads-list]:list-disc',
    '[&>.dads-list>li>.dads-list]:mt-0 [&>.dads-list>li>.dads-list]:font-normal',
    '[&>.dads-list_.dads-list_.dads-list]:list-[circle]',
  ),
  heading: cn(
    styleHook('dads-toc__heading'),
    'mt-0 mb-2',
    inheritedControlFont,
    'tracking-[inherit]',
  ),
};
