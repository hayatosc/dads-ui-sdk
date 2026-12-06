import { cn } from '@dads-ui/styles/dads-cn';

export const styles = {
  root: cn(
    'dads-component-defaults',
    'grid w-[min(100%,24rem)] gap-2 text-solid-gray-800',
    'font-sans text-std-16N-170 leading-150',
    '[&>label]:font-700',
    '[&_p]:m-0',
  ),
  popup: cn(
    'font-sans text-std-16N-170 leading-150 text-solid-gray-800',
    'z-1 box-border w-(--anchor-width) max-w-[calc(100vw-1rem)]',
    'max-h-[min(24rem,var(--available-height))] overflow-y-auto border border-solid p-2',
    'rounded-8 border-solid-gray-420 bg-white',
    'shadow-1',
  ),
  input: cn(
    'box-border min-h-12 w-full border border-solid border-solid-gray-600',
    'rounded-8 bg-white px-4 py-2 font-[inherit] text-inherit',
    'ps-10 [font-size:inherit] leading-[inherit] [font-weight:inherit] [font-style:inherit]',
    'aria-invalid:border-error-1',
    'disabled:bg-solid-gray-50 disabled:text-solid-gray-600',
    'disabled:cursor-default',
  ),
  trigger: cn(
    'box-border min-h-12 w-full border border-solid border-solid-gray-600',
    'rounded-8 bg-white px-4 py-2 font-[inherit] text-inherit',
    'flex items-center [font-size:inherit] leading-[inherit] [font-weight:inherit] [font-style:inherit]',
    'cursor-pointer justify-between text-start',
    'aria-invalid:border-error-1',
    'disabled:bg-solid-gray-50 disabled:text-solid-gray-600',
    'disabled:cursor-default',
  ),
  search: cn(
    'relative',
    '[&>svg]:pointer-events-none [&>svg]:absolute [&>svg]:inset-s-3 [&>svg]:top-1/2 [&>svg]:-translate-y-1/2',
  ),
  option: cn(
    '[&:not([hidden])]:flex [&:not([hidden])]:items-center [&:not([hidden])]:justify-between',
    '[&:not([hidden])]:min-h-11 [&:not([hidden])]:gap-1 [&:not([hidden])]:px-3',
    '[&:not([hidden])]:cursor-pointer',
    'data-highlighted:bg-key-50 data-highlighted:[outline:1px_solid_var(--color-key-900)]',
    'data-highlighted:-outline-offset-1',
    'hover:bg-key-50 hover:[outline:1px_solid_var(--color-key-900)] hover:-outline-offset-1',
    'aria-selected:font-700 aria-selected:text-key-900',
    '[&_mark]:bg-transparent [&_mark]:font-700 [&_mark]:text-inherit',
  ),
  error: 'text-error-1',
};
