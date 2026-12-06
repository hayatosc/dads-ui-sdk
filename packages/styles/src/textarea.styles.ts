import { cn } from '@dads-ui/styles/dads-cn';
import {
  focusOutline,
  focusHalo,
  fieldLabel,
  inheritedControlFont,
  disabledFieldColors,
  disabledFieldHoverColors,
  forcedDisabledField,
  invalidFieldBorder,
} from './presets.styles';

export const styles = {
  root: cn(
    'dads-component-defaults',
    fieldLabel,
    String.raw`before:-mb-4 before:block before:h-0 before:pt-4 before:content-['\200B']`,
  ),
  textarea: cn(
    'box-border block max-w-full border border-solid border-solid-gray-600',
    'rounded-8 bg-white p-4 text-solid-gray-900',
    inheritedControlFont,
    'resize-y tracking-[normal]',
    '[&:read-only:not(:disabled,[aria-disabled=true])]:border-dashed',
    focusOutline,
    focusHalo,
    'dads-hover-writable:border-black',
    invalidFieldBorder,
    disabledFieldColors,
    '[:disabled,[aria-disabled=true]]:resize-none',
    disabledFieldHoverColors,
    'dads-disabled-hover:resize-none',
    forcedDisabledField,
  ),
  counter: cn('mt-2 block text-oln-16N-100 text-solid-gray-600', 'data-exceeded:text-error-1'),
};

export const parts = {
  span: 'sr-only',
};
