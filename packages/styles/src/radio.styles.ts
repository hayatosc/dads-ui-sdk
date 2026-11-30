import { cn } from 'cn';

export function radioClasses(size: keyof typeof sizes, invalid: boolean, className?: string) {
  const variant = sizes[size];
  return {
    root: cn(parts.root, variant.gap),
    control: cn(parts.radio, variant.box),
    label: cn(parts.label, variant.label),
    input: cn(
      parts.input,
      invalid
        ? 'border-dads-error-1 text-dads-error-1 [&:enabled:not([aria-disabled=true])]:hover:border-dads-red-1000 [&:enabled:not([aria-disabled=true])]:hover:text-dads-red-1000'
        : 'border-dads-gray-600 text-dads-key-900 [&:enabled:not([aria-disabled=true])]:hover:border-dads-black [&:enabled:not([aria-disabled=true])]:hover:text-dads-key-1100',
      parts.state,
      parts.mark,
      parts.focus,
      parts.forcedColors,
      variant.input,
      className,
    ),
  };
}

const sizes = {
  sm: {
    gap: 'gap-1',
    box: 'size-6 top-0.75 -mt-0.75 mb-0.75',
    input: 'size-5 border-2 before:size-2.5',
    label: 'text-base/[1.3]',
  },
  md: {
    gap: 'gap-2',
    box: 'size-8 top-1.5 -mt-1.5 mb-1.5',
    input: 'size-6.5 border-2 before:size-3',
    label: 'text-base/[1.3]',
  },
  lg: {
    gap: 'gap-3',
    box: 'size-11 top-2.75 -mt-2.75 mb-2.75',
    input: 'size-9 border-3 before:size-4',
    label: 'text-[1.0625rem]/[1.3]',
  },
};

const parts = {
  root: 'dads-radio flex w-fit items-baseline has-[>span:last-child:not(:empty)]:py-2',
  radio:
    'dads-radio__radio relative flex shrink-0 items-center justify-center rounded-full hover:has-[input:enabled:not(:focus):not([aria-disabled=true]):hover]:bg-dads-gray-420',
  label: 'dads-radio__label font-dads font-normal tracking-normal text-dads-gray-800',
  input: 'dads-radio__input relative m-0 box-border appearance-none rounded-[51%] bg-dads-white',
  state:
    'checked:border-current [&:enabled:not([aria-disabled=true])]:checked:hover:border-current [&:is(:disabled,[aria-disabled=true])]:border-dads-gray-300 [&:is(:disabled,[aria-disabled=true])]:bg-dads-gray-50 [&:is(:disabled,[aria-disabled=true])]:text-dads-gray-300',
  mark: 'checked:before:absolute checked:before:inset-0 checked:before:m-auto checked:before:rounded-[51%] checked:before:bg-current',
  focus:
    'focus:outline-4 focus:outline-offset-2 focus:outline-dads-black focus:ring-2 focus:ring-dads-yellow-300',
  forcedColors: 'forced-colors:appearance-auto forced-colors:checked:before:hidden',
};
