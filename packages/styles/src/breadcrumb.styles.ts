import { cn } from 'cn';

export const styles = {
  hiddenLabel: 'sr-only',
  root: cn(
    'dads-breadcrumb',
    'flex gap-x-1 text-base/[1.7] font-normal text-dads-gray-800',
    'font-dads tracking-[0.02em]',
  ),
  label: `dads-breadcrumb__label shrink-0 after:content-['：']`,
  list: 'dads-breadcrumb__list m-0 p-0',
  item: 'dads-breadcrumb__item inline wrap-break-word',
  link: cn(
    'dads-breadcrumb__link',
    '[&:any-link]:text-dads-blue-1000 [&:any-link]:underline',
    '[&:any-link]:decoration-1 [&:any-link]:underline-offset-3',
    'hover:text-dads-blue-900 hover:decoration-3',
    'active:text-dads-orange-800 active:decoration-1',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:rounded-sm focus-visible:bg-dads-yellow-300',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
  ),
  separator: `dads-breadcrumb__separator before:content-['_'] after:content-['_']`,
  separatorIcon: cn(
    'dads-breadcrumb__separator-icon',
    'mx-0.25 inline-block size-3 align-middle',
    'text-dads-gray-900',
  ),
};
