import { styleHook } from './presets.styles';
import { cn } from 'cn';

export const styles = {
  root: cn(
    styleHook('dads-combobox'),
    'grid w-[min(100%,24rem)] gap-2 text-dads-gray-800',
    'font-dads text-base/normal font-normal',
    '[&>label]:font-bold',
    '[&_p]:m-0',
  ),
  popup: cn(
    styleHook('dads-combobox__popup'),
    'font-dads text-base font-normal text-dads-gray-800',
    'z-1 box-border w-(--anchor-width) max-w-[calc(100vw-1rem)] leading-normal',
    'max-h-[min(24rem,var(--available-height))] overflow-y-auto border border-solid p-2',
    'rounded-lg border-dads-gray-420 bg-dads-white',
    '[box-shadow:var(--elevation-1)]',
  ),
  input: cn(
    styleHook('dads-combobox__input'),
    'box-border min-h-12 w-full border border-solid border-dads-gray-600',
    'rounded-lg bg-dads-white px-4 py-2 font-[inherit] text-inherit',
    'ps-10 [font-size:inherit] leading-[inherit] [font-weight:inherit] [font-style:inherit]',
    'aria-invalid:border-dads-error-1',
    'disabled:bg-dads-gray-50 disabled:text-dads-gray-600',
    'disabled:cursor-default',
  ),
  trigger: cn(
    styleHook('dads-combobox__trigger'),
    'box-border min-h-12 w-full border border-solid border-dads-gray-600',
    'rounded-lg bg-dads-white px-4 py-2 font-[inherit] text-inherit',
    'flex items-center [font-size:inherit] leading-[inherit] [font-weight:inherit] [font-style:inherit]',
    'cursor-pointer justify-between text-start',
    'aria-invalid:border-dads-error-1',
    'disabled:bg-dads-gray-50 disabled:text-dads-gray-600',
    'disabled:cursor-default',
  ),
  search: cn(
    styleHook('dads-combobox__search'),
    'relative',
    '[&>svg]:pointer-events-none [&>svg]:absolute [&>svg]:inset-s-3 [&>svg]:top-1/2 [&>svg]:[translate:0_-50%]',
  ),
  option: cn(
    styleHook('dads-combobox__option'),
    '[&:not([hidden])]:flex [&:not([hidden])]:items-center [&:not([hidden])]:justify-between',
    '[&:not([hidden])]:min-h-11 [&:not([hidden])]:gap-1 [&:not([hidden])]:px-3',
    '[&:not([hidden])]:cursor-pointer',
    'data-highlighted:bg-dads-key-50 data-highlighted:[outline:1px_solid_var(--color-key-900)]',
    'data-highlighted:-outline-offset-1',
    'hover:bg-dads-key-50 hover:[outline:1px_solid_var(--color-key-900)] hover:-outline-offset-1',
    'aria-selected:font-bold aria-selected:text-dads-key-900',
    '[&_mark]:bg-transparent [&_mark]:font-bold [&_mark]:text-inherit',
  ),
  error: styleHook('dads-combobox__error', 'text-dads-error-1'),
};
