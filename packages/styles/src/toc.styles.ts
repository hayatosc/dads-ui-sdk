import { cn } from 'cn';

export const styles = {
  link: cn(
    'dads-toc__link',
    '[&:any-link]:text-inherit [&:any-link]:underline [&:any-link]:decoration-1',
    '[&:any-link]:underline-offset-3',
    'hover:decoration-3',
    'active:decoration-1',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:rounded-sm focus-visible:bg-dads-yellow-300',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
  ),
  root: cn(
    'dads-toc',
    'w-fit text-base/[1.7] font-normal text-dads-gray-800',
    'font-dads tracking-[0.02em]',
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
    'dads-toc__heading',
    'mt-0 mb-2 font-[inherit] [font-size:inherit] leading-[inherit] [font-weight:inherit]',
    'tracking-[inherit] [font-style:inherit]',
  ),
};
