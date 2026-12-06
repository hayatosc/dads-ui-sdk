import { cn } from '@dads-ui/styles/dads-cn';
import {
  focusOutline,
  focusHalo,
  fieldLabel,
  disabledFieldColors,
  disabledFieldHoverColors,
  forcedDisabledField,
  invalidFieldBorder,
} from './presets.styles';

export const selectStyles = {
  root: cn('dads-component-defaults', fieldLabel),
  control: 'relative block w-fit max-w-full',
  select: cn(
    'box-border inline-block max-w-full rounded-8 border border-solid align-baseline',
    'border-solid-gray-600 bg-white ps-4 pe-10 text-inherit',
    'font-[inherit] [font-size:inherit] leading-100 [font-weight:inherit] [font-style:inherit]',
    'appearance-none tracking-[inherit]',
    'data-[size=sm]:h-10',
    'data-[size=md]:h-12',
    'data-[size=lg]:h-14',
    focusOutline,
    focusHalo,
    'hover:border-black',
    invalidFieldBorder,
    '[:disabled,[aria-disabled=true]]:border [:disabled,[aria-disabled=true]]:border-solid',
    disabledFieldColors,
    'dads-disabled-hover:border dads-disabled-hover:border-solid',
    disabledFieldHoverColors,
    'forced-colors:border-[ButtonText] forced-colors:text-[ButtonText]',
    forcedDisabledField,
  ),
  chevron: cn(
    'pointer-events-none absolute inset-y-0 inset-e-4 my-auto size-4',
    '[select:disabled+&]:text-solid-gray-420',
    'forced-colors:text-[ButtonText]',
    'forced-colors:[select:disabled+&]:text-[GrayText]',
  ),
};
