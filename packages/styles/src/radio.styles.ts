import { choiceFocus, choiceValidity, styleHook } from './presets.styles';
import { cn } from 'cn';

export function radioClasses(size: keyof typeof sizes, invalid: boolean, className?: string) {
  const variant = sizes[size];
  return {
    root: cn(parts.root, variant.gap),
    control: cn(parts.radio, variant.box),
    label: cn(parts.label, variant.label),
    input: cn(
      parts.input,
      choiceValidity(invalid ? 'invalid' : 'valid'),
      parts.state,
      parts.mark,
      choiceFocus,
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
    input: 'size-5 border-2 before:size-2.5',
    label: 'text-base/[1.3]',
  },
  md: {
    gap: 'gap-2',
    box: 'top-1.5 -mt-1.5 mb-1.5 size-8',
    input: 'size-6.5 border-2 before:size-3',
    label: 'text-base/[1.3]',
  },
  lg: {
    gap: 'gap-3',
    box: 'top-2.75 -mt-2.75 mb-2.75 size-11',
    input: 'size-9 border-3 before:size-4',
    label: 'text-[1.0625rem]/[1.3]',
  },
};

const parts = {
  root: styleHook(
    'dads-radio',
    'flex w-fit items-baseline has-[>span:last-child:not(:empty)]:py-2',
  ),
  radio: cn(
    styleHook('dads-radio__radio'),
    'relative flex shrink-0 items-center justify-center',
    'rounded-full',
    'hover:has-[input:enabled:not(:focus):not([aria-disabled=true]):hover]:bg-dads-gray-420',
  ),
  label: styleHook('dads-radio__label', 'font-dads font-normal tracking-normal text-dads-gray-800'),
  input: styleHook(
    'dads-radio__input',
    'relative m-0 box-border appearance-none rounded-[51%] bg-dads-white',
  ),
  state: cn(
    'checked:border-current',
    '[&:enabled:not([aria-disabled=true])]:checked:hover:border-current',
    '[:disabled,[aria-disabled=true]]:border-dads-gray-300 [:disabled,[aria-disabled=true]]:bg-dads-gray-50 [:disabled,[aria-disabled=true]]:text-dads-gray-300',
  ),
  mark: 'dads-checked-before:absolute dads-checked-before:inset-0 dads-checked-before:m-auto dads-checked-before:rounded-[51%] dads-checked-before:bg-current',
  forcedColors: 'forced-colors:appearance-auto forced-colors:dads-checked-before:hidden',
};
