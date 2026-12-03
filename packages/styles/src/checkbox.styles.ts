import { choiceFocus, choiceValidity, styleHook } from './presets.styles';
import { cn } from 'cn';

export function checkboxClasses(size: keyof typeof sizes, invalid: boolean, className?: string) {
  const variant = sizes[size];
  return {
    root: cn(parts.root, variant.gap),
    control: cn(parts.checkbox, variant.box),
    label: cn(parts.label, variant.label),
    input: cn(
      parts.input,
      choiceValidity(invalid ? 'invalid' : 'valid'),
      parts.checked,
      parts.disabled,
      choiceFocus,
      parts.mark,
      parts.shape,
      parts.forcedColors,
      variant.input,
      className,
    ),
  };
}

const sizes = {
  sm: {
    gap: 'gap-1',
    box: 'top-0.75 -mt-0.75 mb-0.75 size-6',
    input: 'border-2',
    label: 'text-base/[1.3]',
  },
  md: {
    gap: 'gap-2',
    box: 'top-1.5 -mt-1.5 mb-1.5 size-8',
    input: 'border-2 before:scale-[calc(20/14)]',
    label: 'text-base/[1.3]',
  },
  lg: {
    gap: 'gap-2',
    box: 'top-2.5 -mt-2.5 mb-2.5 size-11',
    input: 'border-3 before:scale-[calc(27/14)]',
    label: 'text-[1.0625rem]/[1.3]',
  },
};

const parts = {
  root: styleHook(
    'dads-checkbox',
    'flex w-fit items-baseline has-[>span:last-child:not(:empty)]:py-2',
  ),
  checkbox: cn(
    styleHook('dads-checkbox__checkbox'),
    'relative flex shrink-0 items-center justify-center',
    'rounded-[12.5%]',
    'hover:has-[input:enabled:not(:focus):not([aria-disabled=true]):hover]:bg-dads-gray-420',
  ),
  label: styleHook(
    'dads-checkbox__label',
    'font-dads font-normal tracking-normal text-dads-gray-800',
  ),
  input: cn(
    styleHook('dads-checkbox__input'),
    'm-0 box-border size-3/4',
    'appearance-none rounded-[calc(100%/9)] bg-dads-white bg-clip-padding',
  ),
  checked: cn(
    'checked:border-current checked:bg-current indeterminate:border-current indeterminate:bg-current',
    '[&:enabled:not([aria-disabled=true])]:checked:hover:border-current [&:enabled:not([aria-disabled=true])]:indeterminate:hover:border-current',
  ),
  disabled: cn(
    '[&:is(:disabled,[aria-disabled=true])]:border-dads-gray-300 [&:is(:disabled,[aria-disabled=true])]:bg-dads-gray-50 [&:is(:disabled,[aria-disabled=true])]:text-dads-gray-300',
    '[&:is(:disabled,[aria-disabled=true])]:checked:bg-current [&:is(:disabled,[aria-disabled=true])]:indeterminate:bg-current',
  ),
  // The official clip-path is drawn in a 14px box and scales from the physical top left.
  mark: cn(
    'before:hidden',
    'before:size-3.5 before:origin-top-left',
    'before:bg-dads-white',
    'indeterminate:before:block dads-checked-before:block',
  ),
  shape:
    "indeterminate:before:[clip-path:path('M2,6h10v2H2Z')] dads-checked-before:[clip-path:path('M5.6,11.2L12.65,4.15L11.25,2.75L5.6,8.4L2.75,5.55L1.35,6.95L5.6,11.2Z')]",
  forcedColors:
    'forced-colors:appearance-auto forced-colors:indeterminate:before:hidden forced-colors:dads-checked-before:hidden',
};
