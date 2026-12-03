import { styleHook } from './presets.styles';
import { cn } from 'cn';

export const styles = {
  root: styleHook('dads-mega-menu', 'font-dads text-dads-gray-900'),
  viewport: cn(
    styleHook('dads-mega-menu__viewport'),
    'font-dads text-dads-gray-900',
    'z-10 max-h-(--available-height) w-[min(var(--anchor-width),var(--available-width))] overflow-auto',
    'border',
    'border-solid border-dads-gray-420 bg-dads-white',
    '[box-shadow:0_0.25rem_0.5rem_var(--color-neutral-opacity-gray-100)]',
  ),
  list: cn(
    styleHook('dads-mega-menu__list'),
    'm-0 flex flex-wrap items-stretch p-0',
    'list-none',
    '[border-bottom:1px_solid_var(--color-neutral-solid-gray-420)]',
  ),
  item: cn(
    styleHook('dads-mega-menu__item'),
    'relative inline-flex min-h-16 items-center gap-1 border-0 bg-transparent px-5 py-4',
    'text-inherit no-underline',
    'font-[inherit] [font-size:inherit] [font-weight:inherit]',
    'leading-[1.3]',
    'cursor-pointer [font-style:inherit]',
    'hover:bg-dads-gray-50',
    'focus-visible:bg-dads-yellow-300',
    `aria-expanded:font-bold`,
    `[&[aria-expanded='true']::after]:absolute [&[aria-expanded='true']::after]:inset-s-0 [&[aria-expanded='true']::after]:inset-e-0 [&[aria-expanded='true']::after]:inset-bs-auto [&[aria-expanded='true']::after]:inset-be-0`,
    `[&[aria-expanded='true']::after]:[border-bottom:4px_solid_currentColor]`,
    `[&[aria-expanded='true']::after]:dads-content-empty`,
    `[&[aria-expanded='true']_svg]:transform-[rotate(180deg)]`,
  ),
  content: cn(
    styleHook('dads-mega-menu__content'),
    'grid grid-cols-[minmax(0,1fr)_minmax(0,3fr)] gap-6 p-6 wrap-anywhere',
    '[&_a:any-link]:text-dads-key-1000 [&_a:any-link]:underline',
    '[&_a:any-link]:underline-offset-3',
    '[@media(max-width:47.99rem)]:grid-cols-[1fr]',
  ),
  summary: cn(
    styleHook('dads-mega-menu__summary'),
    'grid content-start justify-items-start gap-3 pe-6',
    '[border-inline-end:1px_solid_var(--color-neutral-solid-gray-420)]',
    '[&_strong]:text-xl',
    '[@media(max-width:47.99rem)]:pe-0 [@media(max-width:47.99rem)]:[border-inline-end:0]',
  ),
  destinations: cn(
    styleHook('dads-mega-menu__destinations'),
    'm-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] content-start gap-3 p-0',
  ),
};
