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

export const styles = {
  root: cn(styleHook('dads-input-text'), fieldLabel, trackedFont),
  input: cn(
    styleHook('dads-input-text__input'),
    'box-border max-w-full border border-solid border-dads-gray-600',
    'rounded-lg bg-dads-white px-4 py-3 text-dads-gray-900',
    'font-[inherit] [font-size:inherit] leading-none [font-weight:inherit] [font-style:inherit]',
    'tracking-[normal]',
    'data-[size=sm]:h-10',
    'data-[size=md]:h-12',
    'data-[size=lg]:h-14',
    '[&:read-only:not(:disabled,[aria-disabled=true])]:border-dashed',
    focusOutline,
    focusHalo,
    'dads-hover-writable:border-dads-black',
    invalidFieldBorder,
    disabledFieldColors,
    disabledFieldHoverColors,
    forcedDisabledField,
  ),
};
