import { bodyTypography } from './presets.styles';
import { cn } from 'cn';

const bar =
  'text-dads-key-1200 [stroke-dasharray:100] [stroke-dashoffset:calc(100-clamp(0,var(--value,35),100))] forced-colors:text-[CanvasText]';

export const styles = {
  root: cn(
    'dads-component-defaults',
    'flex items-center justify-center gap-x-2 gap-y-4 text-dads-gray-900',
    bodyTypography,
    'data-[type=stacked]:flex-col',
    'data-[type=stacked-underlay]:me-auto data-[type=stacked-underlay]:flex-col',
    'data-[type=stacked-underlay]:ms-auto data-[type=stacked-underlay]:box-border',
    'data-[type=stacked-underlay]:w-fit data-[type=stacked-underlay]:max-w-full',
    'data-[type=stacked-underlay]:rounded-[calc(var(--dads-radius-md)*2)] data-[type=stacked-underlay]:border',
    'data-[type=stacked-underlay]:border-solid',
    'data-[type=stacked-underlay]:border-dads-gray-500',
    'data-[type=stacked-underlay]:bg-dads-white',
    'data-[type=stacked-underlay]:p-4',
  ),
  radialUnderlay: 'data-[type=stacked-underlay]:min-h-32 data-[type=stacked-underlay]:min-w-32',
  linearUnderlay: 'data-[type=stacked-underlay]:p-6',
  track: 'stroke-current text-dads-key-100 forced-colors:text-[Canvas]',
  spinnerBar: cn(bar, 'origin-center transform-[rotate(-90deg)]'),
  spinnerBarIndeterminate:
    'animate-[dads-spinner-bar-rotate_2.5s_cubic-bezier(0.4,0,0.3,1)_infinite,dads-spinner-bar-dash_2.5s_cubic-bezier(0.4,0,0.3,1)_infinite]',
  linearBar: bar,
  linearBarIndeterminate:
    'animate-[dads-linear-rotate_4s_linear_infinite] [stroke-dasharray:35_65]',
  border: 'text-dads-key-1200 forced-colors:text-[CanvasText]',
  spinner: cn(
    'dads-in-g:origin-center',
    '[&[data-indeterminate]_g]:animate-[dads-spinner-rotate_13s_linear_infinite]',
    '[&[data-indeterminate]_g>g]:animate-[dads-spinner-group-rotate_2.5s_linear_infinite]',
    'motion-reduce:animate-none!',
    'motion-reduce:**:animate-none!',
  ),
  linear: cn('max-w-full', 'motion-reduce:animate-none! motion-reduce:**:animate-none!'),
  static: 'text-dads-key-1200 forced-colors:text-[CanvasText]',
  percentage: cn(
    'dads-in-span:inline-block dads-in-span:min-w-[2ch] dads-in-span:text-end dads-in-span:tracking-normal dads-in-span:tabular-nums',
  ),
  announcement: cn(
    'absolute -m-px size-px overflow-hidden border-0 p-0 whitespace-nowrap [clip-path:inset(50%)]',
  ),
};
