import { cn } from 'cn';

export const parts = {
  root: 'dads-accordion border-b border-dads-gray-420',
  summary: cn(
    'dads-accordion__summary group/summary',
    'relative block cursor-default py-2 ps-8 pe-2',
    'font-dads text-base/[1.7] font-normal tracking-[0.02em] text-dads-gray-800',
    'marker:content-none',
    'hover:not-focus-visible:bg-dads-gray-50 focus-visible:rounded-sm focus-visible:bg-dads-yellow-300',
    'md:py-4 md:ps-13 md:pe-4',
    'md:text-lg/[1.6]',
    '[&::-webkit-details-marker]:hidden',
  ),
  Heading: 'm-0 [font:inherit]',
  icon: cn(
    'dads-accordion__icon',
    'absolute inset-s-0.5 top-2 inline-flex size-5',
    'translate-y-[calc(0.5lh-50%)]',
    'items-center justify-center',
    'rounded-full border border-current bg-dads-white text-dads-key-1000 in-[details[open]>summary]:rotate-180',
    'group-hover/summary:outline-2',
    'md:inset-s-1.5 md:top-3.5 md:size-8',
  ),
  iconSvg: 'dads-accordion__icon-svg pointer-events-none mt-0.5 size-4 md:size-6',
  content: 'dads-accordion__content py-4 pe-2 ps-8 md:py-6 md:pe-4 md:ps-13',
  backLink: cn(
    'dads-accordion__back-link',
    'flex w-fit items-start gap-1.5',
    'text-dads-blue-1000 underline decoration-1 underline-offset-3',
    '[text-spacing-trim:trim-start]',
    'hover:text-dads-blue-900 hover:decoration-3 focus-visible:rounded-sm focus-visible:bg-dads-yellow-300 active:text-dads-orange-800 active:decoration-1',
  ),
  backLinkIcon: 'dads-accordion__back-link-icon mt-[calc((1lh-1.5rem)/2)] shrink-0',
};
