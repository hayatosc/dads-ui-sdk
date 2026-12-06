import { cn } from '@dads-ui/styles/dads-cn';
import {
  focusOutline,
  focusHalo,
  fieldLabel,
  trackedFont,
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
    trackedFont,
    String.raw`before:-mb-4 before:block before:h-0 before:pt-4 before:content-['\200B']`,
  ),
  textarea: cn(
    'box-border block max-w-full border border-solid border-dads-gray-600',
    'rounded-dads-8 bg-dads-white p-4 text-dads-gray-900',
    inheritedControlFont,
    'resize-y tracking-[normal]',
    '[&:read-only:not(:disabled,[aria-disabled=true])]:border-dashed',
    focusOutline,
    focusHalo,
    'dads-hover-writable:border-dads-black',
    invalidFieldBorder,
    disabledFieldColors,
    '[:disabled,[aria-disabled=true]]:resize-none',
    disabledFieldHoverColors,
    'dads-disabled-hover:resize-none',
    forcedDisabledField,
  ),
  counter: cn(
    'mt-2 block text-base tracking-[0.02em] text-dads-gray-600',
    'leading-none',
    'data-exceeded:text-dads-error-1',
  ),
};

export const parts = {
  span: 'sr-only',
};
