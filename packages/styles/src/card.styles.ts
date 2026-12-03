import { cn } from '@dads-ui/styles/dads-cn';
import { focusOutline, focusHalo, borderedSurface } from './presets.styles';

export const styles = {
  root: cn(
    'dads-component-defaults',
    'relative z-0 box-border flex w-full max-w-100 min-w-0 flex-col',
    'rounded-[calc(2*var(--dads-radius-md))]',
    borderedSurface,
    'font-dads text-base font-normal text-dads-gray-800',
    'leading-[1.7] tracking-[0.02em] wrap-anywhere',
  ),
  link: cn(
    '[&:any-link]:block',
    '[&:any-link]:rounded-[calc(2*var(--dads-radius-md)-1px)_calc(2*var(--dads-radius-md)-1px)_0_0]',
    '[&:any-link]:pb-4 [&:any-link]:text-inherit [&:any-link]:[text-decoration:inherit]',
    focusOutline,
    focusHalo,
  ),
  image: cn(
    'block h-auto w-full',
    'rounded-[calc(2*var(--dads-radius-md)-1px)_calc(2*var(--dads-radius-md)-1px)_0_0]',
  ),
  title: cn(
    'mx-6 mt-4 mb-0 block text-xl/normal font-bold text-dads-gray-900',
    'tracking-[0.02em]',
    'in-[a[href]]:underline in-[a[href]]:decoration-1',
    'in-[a[href]]:underline-offset-3',
    '[@media(hover:hover)]:[a[href]:hover_&]:decoration-3',
  ),
  content: 'grid grow grid-rows-[1fr_auto] gap-8 px-6 pt-0 pb-4 [&>*]:min-w-0',
  footer: 'm-0 flex list-none flex-wrap items-center justify-end gap-4 p-0',
};
