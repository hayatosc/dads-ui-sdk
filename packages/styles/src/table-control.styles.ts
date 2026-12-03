import { mediumActionDimensions } from './presets.styles';
import { cn } from 'cn';

export const styles = {
  root: cn(
    'dads-component-defaults',
    'grid grid-cols-[minmax(0,1fr)] gap-4 text-dads-gray-900',
    'font-dads leading-normal',
  ),
  bar: 'flex min-w-0 flex-wrap items-center gap-3',
  trailing: 'ms-auto flex min-w-0 flex-wrap items-center gap-3',
  search: 'flex min-w-0 flex-wrap items-center gap-3',
  sizes: 'm-0 flex min-w-0 flex-wrap items-center gap-3 border-0 p-0',
  pagination: cn(
    'flex min-w-0 flex-wrap items-center gap-4',
    'dads-in-span:min-w-15 dads-in-span:text-center',
    'dads-in-button:grid dads-in-button:size-11 dads-in-button:place-items-center dads-in-button:border',
    'dads-in-button:rounded-[50%] dads-in-button:border-solid dads-in-button:border-current',
    'dads-in-button:cursor-pointer dads-in-button:bg-dads-white dads-in-button:text-dads-key-1000',
    'dads-in-button-enabled-hover:[border-width:3px] dads-in-button-enabled-hover:bg-dads-key-200',
    'dads-in-button-disabled:cursor-default dads-in-button-disabled:text-dads-gray-420',
    'forced-colors:dads-in-button-disabled:text-[GrayText]',
  ),
  field: cn(
    'box-border inline-flex min-h-12 max-w-full items-center gap-2 border border-solid px-3',
    'rounded-lg border-dads-gray-600 bg-dads-white',
    'dads-in-input:w-44 dads-in-input:min-w-0 dads-in-input:font-[inherit] dads-in-input:[font-size:inherit]',
    'dads-in-input:border-0 dads-in-input:leading-[inherit] dads-in-input:[font-weight:inherit] dads-in-input:[font-style:inherit]',
    'dads-in-input:border-none dads-in-input:bg-transparent',
    'dads-in-input-placeholder:text-dads-gray-600 dads-in-input-placeholder:opacity-100',
    'dads-in-svg:flex-none',
    'focus-within:dads-focus-outline focus-within:outline-offset-2',
    'focus-within:dads-focus-halo',
    'dads-in-input-focus-visible:shadow-none dads-in-input-focus-visible:dads-outline-none',
  ),
  submit: cn(
    mediumActionDimensions,
    'rounded-lg border-4 border-double border-transparent',
    'bg-dads-key-900 font-[inherit] [font-size:inherit] font-bold text-dads-white',
    'cursor-pointer leading-[inherit] [font-style:inherit]',
    'hover:bg-dads-key-1000 hover:underline',
  ),
  textButton: cn(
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
