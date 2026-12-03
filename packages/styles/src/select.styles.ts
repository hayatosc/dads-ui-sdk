import { cn } from 'cn';
import {
  focusOutline,
  focusHalo,
  styleHook,
  fieldLabel,
  trackedFont,
  disabledFieldColors,
  disabledFieldHoverColors,
  forcedDisabledField,
  invalidFieldBorder,
} from './presets.styles';

export const selectStyles = {
  root: cn(styleHook('dads-select'), fieldLabel, trackedFont),
  control: styleHook('dads-select__control', 'relative block w-fit max-w-full'),
  select: cn(
    styleHook('dads-select__select'),
    'box-border inline-block max-w-full rounded-lg border border-solid align-baseline',
    'border-dads-gray-600 bg-dads-white ps-4 pe-10 text-inherit',
    'font-[inherit] [font-size:inherit] leading-none [font-weight:inherit] [font-style:inherit]',
    'appearance-none tracking-[inherit]',
    'data-[size=sm]:h-10',
    'data-[size=md]:h-12',
    'data-[size=lg]:h-14',
    focusOutline,
    focusHalo,
    'hover:border-dads-black',
    invalidFieldBorder,
    '[:disabled,[aria-disabled=true]]:border [:disabled,[aria-disabled=true]]:border-solid',
    disabledFieldColors,
    'dads-disabled-hover:border dads-disabled-hover:border-solid',
    disabledFieldHoverColors,
    'forced-colors:border-[ButtonText] forced-colors:text-[ButtonText]',
    forcedDisabledField,
  ),
  chevron: cn(
    styleHook('dads-select__chevron'),
    'pointer-events-none absolute inset-y-0 inset-e-4 my-auto size-4',
    String.raw`[.dads-select\_\_select:disabled+&]:text-dads-gray-420`,
    'forced-colors:text-[ButtonText]',
    String.raw`forced-colors:[.dads-select\_\_select:disabled+&]:text-[GrayText]`,
  ),
};
