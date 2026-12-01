import { cn } from 'cn';

export const styles = {
  root: cn(
    'dads-card',
    'relative z-0 box-border flex w-full max-w-100 min-w-0 flex-col',
    'rounded-[calc(2*var(--dads-radius-md))]',
    'border border-solid border-dads-gray-420 bg-dads-white',
    'font-dads text-base font-normal text-dads-gray-800',
    'leading-[1.7] tracking-[0.02em] wrap-anywhere',
  ),
  link: cn(
    'dads-card__link',
    '[&:any-link]:block',
    '[&:any-link]:rounded-[calc(2*var(--dads-radius-md)-1px)_calc(2*var(--dads-radius-md)-1px)_0_0]',
    '[&:any-link]:pb-4 [&:any-link]:text-inherit [&:any-link]:[text-decoration:inherit]',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
  ),
  image: cn(
    'dads-card__image',
    'block h-auto w-full',
    'rounded-[calc(2*var(--dads-radius-md)-1px)_calc(2*var(--dads-radius-md)-1px)_0_0]',
  ),
  title: cn(
    'dads-card__title',
    'mx-6 mt-4 mb-0 block text-xl/normal font-bold text-dads-gray-900',
    'tracking-[0.02em]',
    String.raw`in-[.dads-card\_\_link]:underline in-[.dads-card\_\_link]:decoration-1`,
    String.raw`in-[.dads-card\_\_link]:underline-offset-3`,
    String.raw`[@media(hover:hover)]:[.dads-card\_\_link:hover_&]:decoration-3`,
  ),
  content: 'dads-card__content grow grid grid-rows-[1fr_auto] gap-8 pt-0 pb-4 px-6 [&>*]:min-w-0',
  footer: 'dads-card__footer m-0 flex flex-wrap gap-4 items-center justify-end p-0 list-none',
};
