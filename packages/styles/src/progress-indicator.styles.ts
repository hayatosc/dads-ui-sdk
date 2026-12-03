import { styleHook, bodyTypography } from './presets.styles';
import { cn } from 'cn';

export const styles = {
  root: cn(
    styleHook('dads-progress-indicator'),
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
    String.raw`[&[data-type=stacked-underlay]:has(.dads-progress-indicator\_\_spinner,.dads-progress-indicator\_\_static)]:min-w-32`,
    String.raw`[&[data-type=stacked-underlay]:has(.dads-progress-indicator\_\_spinner,.dads-progress-indicator\_\_static)]:min-h-32`,
    String.raw`[&[data-type=stacked-underlay]:has(.dads-progress-indicator\_\_spinner,.dads-progress-indicator\_\_static)]:p-4`,
    String.raw`[&[data-type=stacked-underlay]:has(.dads-progress-indicator\_\_linear)]:p-6`,
  ),
  track: styleHook(
    'dads-progress-indicator__track',
    'stroke-current text-dads-key-100 forced-colors:text-[Canvas]',
  ),
  bar: cn(
    styleHook('dads-progress-indicator__bar'),
    'text-dads-key-1200 [stroke-dashoffset:calc(100-clamp(0,var(--value,35),100))]',
    String.raw`in-[.dads-progress-indicator\_\_spinner]:[stroke-dasharray:100]`,
    String.raw`in-[.dads-progress-indicator\_\_spinner]:transform-[rotate(-90deg)]`,
    String.raw`in-[.dads-progress-indicator\_\_spinner]:origin-center`,
    String.raw`[.dads-progress-indicator\_\_spinner[data-indeterminate]_&]:animate-[dads-spinner-bar-rotate_2.5s_cubic-bezier(0.4,0,0.3,1)_infinite,dads-spinner-bar-dash_2.5s_cubic-bezier(0.4,0,0.3,1)_infinite]`,
    String.raw`in-[.dads-progress-indicator\_\_linear]:[stroke-dasharray:100]`,
    String.raw`[.dads-progress-indicator\_\_linear[data-indeterminate]_&]:[stroke-dasharray:35_65]`,
    String.raw`[.dads-progress-indicator\_\_linear[data-indeterminate]_&]:animate-[dads-linear-rotate_4s_linear_infinite]`,
    'forced-colors:text-[CanvasText]',
  ),
  border: styleHook(
    'dads-progress-indicator__border',
    'text-dads-key-1200 forced-colors:text-[CanvasText]',
  ),
  spinner: cn(
    styleHook('dads-progress-indicator__spinner'),
    '[&_g]:origin-center',
    '[&[data-indeterminate]_g]:animate-[dads-spinner-rotate_13s_linear_infinite]',
    '[&[data-indeterminate]_g>g]:animate-[dads-spinner-group-rotate_2.5s_linear_infinite]',
    'motion-reduce:animate-none!',
    'motion-reduce:**:animate-none!',
  ),
  linear: cn(
    styleHook('dads-progress-indicator__linear'),
    'max-w-full',
    'motion-reduce:animate-none! motion-reduce:**:animate-none!',
  ),
  static: styleHook(
    'dads-progress-indicator__static',
    'text-dads-key-1200 forced-colors:text-[CanvasText]',
  ),
  percentage: cn(
    styleHook('dads-progress-indicator__percentage'),
    '[&_span]:inline-block [&_span]:min-w-[2ch] [&_span]:text-end [&_span]:tracking-normal [&_span]:tabular-nums',
  ),
  announcement: cn(
    styleHook('dads-progress-indicator__announcement'),
    'absolute -m-px size-px overflow-hidden border-0 p-0 whitespace-nowrap [clip-path:inset(50%)]',
  ),
};
