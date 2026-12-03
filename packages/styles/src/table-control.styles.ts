import { styleHook, mediumActionDimensions } from './presets.styles';
import { cn } from 'cn';

export const styles = {
  root: cn(
    styleHook('dads-table-control'),
    'grid grid-cols-[minmax(0,1fr)] gap-4 text-dads-gray-900',
    'font-dads leading-normal',
  ),
  bar: styleHook('dads-table-control__bar', 'flex min-w-0 flex-wrap items-center gap-3'),
  trailing: styleHook(
    'dads-table-control__trailing',
    'ms-auto flex min-w-0 flex-wrap items-center gap-3',
  ),
  search: styleHook('dads-table-control__search', 'flex min-w-0 flex-wrap items-center gap-3'),
  sizes: styleHook(
    'dads-table-control__sizes',
    'm-0 flex min-w-0 flex-wrap items-center gap-3 border-0 p-0',
  ),
  pagination: cn(
    styleHook('dads-table-control__pagination'),
    'flex min-w-0 flex-wrap items-center gap-4',
    '[&_span]:min-w-15 [&_span]:text-center',
    '[&_button]:grid [&_button]:size-11 [&_button]:place-items-center [&_button]:border',
    '[&_button]:rounded-[50%] [&_button]:border-solid [&_button]:border-current',
    '[&_button]:cursor-pointer [&_button]:bg-dads-white [&_button]:text-dads-key-1000',
    '[&_button:enabled:hover]:[border-width:3px] [&_button:enabled:hover]:bg-dads-key-200',
    '[&_button:disabled]:cursor-default [&_button:disabled]:text-dads-gray-420',
    'forced-colors:[&_button:disabled]:text-[GrayText]',
  ),
  field: cn(
    styleHook('dads-table-control__field'),
    'box-border inline-flex min-h-12 max-w-full items-center gap-2 border border-solid px-3',
    'rounded-lg border-dads-gray-600 bg-dads-white',
    '[&_input]:w-44 [&_input]:min-w-0 [&_input]:font-[inherit] [&_input]:[font-size:inherit]',
    '[&_input]:border-0 [&_input]:leading-[inherit] [&_input]:[font-weight:inherit] [&_input]:[font-style:inherit]',
    '[&_input]:border-none [&_input]:bg-transparent',
    '[&_input::placeholder]:text-dads-gray-600 [&_input::placeholder]:opacity-100',
    '[&_svg]:flex-none',
    'focus-within:[outline:0.25rem_solid_var(--color-neutral-black)] focus-within:outline-offset-2',
    'focus-within:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    '[&_input:focus-visible]:shadow-none [&_input:focus-visible]:[outline:none]',
  ),
  submit: cn(
    styleHook('dads-table-control__submit'),
    mediumActionDimensions,
    'rounded-lg border-4 border-double border-transparent',
    'bg-dads-key-900 font-[inherit] [font-size:inherit] font-bold text-dads-white',
    'cursor-pointer leading-[inherit] [font-style:inherit]',
    'hover:bg-dads-key-1000 hover:underline',
  ),
  textButton: cn(
    styleHook('dads-table-control__text-button'),
    'min-h-11 border-0 bg-transparent p-1 text-dads-key-1000 underline',
    'font-[inherit] [font-size:inherit] [font-weight:inherit] underline-offset-3',
    'cursor-pointer leading-[inherit] [font-style:inherit]',
    'hover:bg-dads-key-50',
    `aria-pressed:font-bold aria-pressed:text-inherit`,
    `aria-pressed:no-underline`,
  ),
};

export const parts = {
  span: 'sr-only',
};
