import { styleHook, focusSurface, linkHover, linkActive, bodyTypography } from './presets.styles';
import { cn } from 'cn';

export const parts = {
  root: styleHook('dads-accordion', 'border-b border-dads-gray-420'),
  summary: cn(
    styleHook('dads-accordion__summary', 'group/summary'),
    'relative block cursor-default py-2 ps-8 pe-2',
    bodyTypography,
    'text-dads-gray-800',
    'marker:content-none',
    'hover:not-focus-visible:bg-dads-gray-50',
    focusSurface,
    'md:py-4 md:ps-13 md:pe-4',
    'md:text-lg/[1.6]',
    '[&::-webkit-details-marker]:hidden',
  ),
  Heading: 'm-0 [font:inherit]',
  icon: cn(
    styleHook('dads-accordion__icon'),
    'absolute inset-s-0.5 top-2 inline-flex size-5',
    'translate-y-[calc(0.5lh-50%)]',
    'items-center justify-center',
    'rounded-full border border-current bg-dads-white text-dads-key-1000 in-[details[open]>summary]:rotate-180',
    'group-hover/summary:outline-2',
    'md:inset-s-1.5 md:top-3.5 md:size-8',
  ),
  iconSvg: styleHook('dads-accordion__icon-svg', 'pointer-events-none mt-0.5 size-4 md:size-6'),
  content: styleHook('dads-accordion__content', 'py-4 ps-8 pe-2 md:py-6 md:ps-13 md:pe-4'),
  backLink: cn(
    styleHook('dads-accordion__back-link'),
    'flex w-fit items-start gap-1.5',
    'text-dads-blue-1000 underline decoration-1 underline-offset-3',
    '[text-spacing-trim:trim-start]',
    linkHover,
    focusSurface,
    linkActive,
  ),
  backLinkIcon: styleHook('dads-accordion__back-link-icon', 'mt-[calc((1lh-1.5rem)/2)] shrink-0'),
};
