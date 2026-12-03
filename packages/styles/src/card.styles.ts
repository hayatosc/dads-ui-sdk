import { cn } from 'cn';
import { focusOutline, focusHalo, styleHook, borderedSurface } from './presets.styles';

export const styles = {
  root: cn(
    styleHook('dads-card'),
    'relative z-0 box-border flex w-full max-w-100 min-w-0 flex-col',
    'rounded-[calc(2*var(--dads-radius-md))]',
    borderedSurface,
    'font-dads text-base font-normal text-dads-gray-800',
    'leading-[1.7] tracking-[0.02em] wrap-anywhere',
  ),
  link: cn(
    styleHook('dads-card__link'),
    '[&:any-link]:block',
    '[&:any-link]:rounded-[calc(2*var(--dads-radius-md)-1px)_calc(2*var(--dads-radius-md)-1px)_0_0]',
    '[&:any-link]:pb-4 [&:any-link]:text-inherit [&:any-link]:[text-decoration:inherit]',
    focusOutline,
    focusHalo,
  ),
  image: cn(
    styleHook('dads-card__image'),
    'block h-auto w-full',
    'rounded-[calc(2*var(--dads-radius-md)-1px)_calc(2*var(--dads-radius-md)-1px)_0_0]',
  ),
  title: cn(
    styleHook('dads-card__title'),
    'mx-6 mt-4 mb-0 block text-xl/normal font-bold text-dads-gray-900',
    'tracking-[0.02em]',
    String.raw`in-[.dads-card\_\_link]:underline in-[.dads-card\_\_link]:decoration-1`,
    String.raw`in-[.dads-card\_\_link]:underline-offset-3`,
    String.raw`[@media(hover:hover)]:[.dads-card\_\_link:hover_&]:decoration-3`,
  ),
  content: styleHook(
    'dads-card__content',
    'grid grow grid-rows-[1fr_auto] gap-8 px-6 pt-0 pb-4 [&>*]:min-w-0',
  ),
  footer: styleHook(
    'dads-card__footer',
    'm-0 flex list-none flex-wrap items-center justify-end gap-4 p-0',
  ),
};
