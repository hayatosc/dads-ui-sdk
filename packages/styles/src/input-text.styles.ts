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

export const styles = {
  root: cn('dads-component-defaults', fieldLabel),
  input: cn(
    'box-border max-w-full border border-solid border-solid-gray-600',
    'rounded-8 bg-white px-4 py-3 text-solid-gray-900',
    'font-[inherit] [font-size:inherit] leading-100 [font-weight:inherit] [font-style:inherit]',
    'tracking-[normal]',
    'data-[size=sm]:h-10',
    'data-[size=md]:h-12',
    'data-[size=lg]:h-14',
    '[&:read-only:not(:disabled,[aria-disabled=true])]:border-dashed',
    focusOutline,
    focusHalo,
    'dads-hover-writable:border-black',
    invalidFieldBorder,
    disabledFieldColors,
    disabledFieldHoverColors,
    forcedDisabledField,
  ),
};
