import { cn } from '@dads-ui/styles/dads-cn';
import {
  focusOutline,
  focusHalo,
  focusSurface,
  trackedFont,
  inheritedControlFont,
} from './presets.styles';

export const styles = {
  link: cn(
    '[&:any-link]:text-inherit [&:any-link]:underline [&:any-link]:decoration-1',
    '[&:any-link]:underline-offset-3',
    'hover:decoration-3',
    'active:decoration-1',
    focusOutline,
    focusSurface,
    focusHalo,
  ),
  root: cn(
    'dads-component-defaults',
    'w-fit text-dads-16/dads-170 font-normal text-dads-gray-800',
    trackedFont,
    'data-border:pe-6 data-border:pt-3 data-border:[border:1px_var(--color-neutral-solid-gray-420)]',
    'data-border:ps-5 data-border:pb-6',
    'data-[border=dotted]:border-dotted',
    'data-[border=solid]:border-solid',
    '[&>:is(ol,ul)[data-spacing]:has(:is(ol,ul)[data-spacing])]:list-none [&>:is(ol,ul)[data-spacing]:has(:is(ol,ul)[data-spacing])]:ps-0',
    '[&>:is(ol,ul)[data-spacing]:has(:is(ol,ul)[data-spacing])]:font-bold',
    '[&>:is(ol,ul)[data-spacing]_:is(ol,ul)[data-spacing]]:list-disc',
    '[&>:is(ol,ul)[data-spacing]>li>:is(ol,ul)[data-spacing]]:mt-0 [&>:is(ol,ul)[data-spacing]>li>:is(ol,ul)[data-spacing]]:font-normal',
    '[&>:is(ol,ul)[data-spacing]_:is(ol,ul)[data-spacing]_:is(ol,ul)[data-spacing]]:list-[circle]',
  ),
  heading: cn('mt-0 mb-2', inheritedControlFont, 'tracking-[inherit]'),
};
