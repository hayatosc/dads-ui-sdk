import { cn } from 'cn';

export function checkboxClasses(size: keyof typeof sizes, invalid: boolean, className?: string) {
  const variant = sizes[size];
  return {
    root: cn(parts.root, variant.gap),
    control: cn(parts.checkbox, variant.box),
    label: cn(parts.label, variant.label),
    input: cn(
      parts.input,
      invalid
        ? cn(
            'border-dads-error-1 text-dads-error-1',
            'enabled-hover:border-dads-red-1000 enabled-hover:text-dads-red-1000',
          )
        : cn(
            'border-dads-gray-600 text-dads-key-900',
            'enabled-hover:border-dads-black enabled-hover:text-dads-key-1100',
          ),
      parts.checked,
      parts.disabled,
      parts.focus,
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
    box: 'size-6 top-0.75 -mt-0.75 mb-0.75',
    input: 'border-2',
    label: 'text-base/[1.3]',
  },
  md: {
    gap: 'gap-2',
    box: 'size-8 top-1.5 -mt-1.5 mb-1.5',
    input: 'border-2 before:scale-[calc(20/14)]',
    label: 'text-base/[1.3]',
  },
  lg: {
    gap: 'gap-2',
    box: 'size-11 top-2.5 -mt-2.5 mb-2.5',
    input: 'border-3 before:scale-[calc(27/14)]',
    label: 'text-[1.0625rem]/[1.3]',
  },
};

const parts = {
  root: 'dads-checkbox flex w-fit items-baseline has-[>span:last-child:not(:empty)]:py-2',
  checkbox: cn(
    'dads-checkbox__checkbox',
    'relative flex shrink-0 items-center justify-center',
    'rounded-[12.5%]',
    'hover:has-[input:enabled:not(:focus):not([aria-disabled=true]):hover]:bg-dads-gray-420',
  ),
  label: 'dads-checkbox__label font-dads font-normal tracking-normal text-dads-gray-800',
  input: cn(
    'dads-checkbox__input',
    'm-0 box-border size-3/4',
    'appearance-none rounded-[calc(100%/9)] bg-dads-white bg-clip-padding',
  ),
  checked: cn(
    'checked:border-current checked:bg-current indeterminate:border-current indeterminate:bg-current',
    '[&:enabled:not([aria-disabled=true])]:checked:hover:border-current [&:enabled:not([aria-disabled=true])]:indeterminate:hover:border-current',
  ),
  disabled:
    '[&:is(:disabled,[aria-disabled=true])]:border-dads-gray-300 [&:is(:disabled,[aria-disabled=true])]:bg-dads-gray-50 [&:is(:disabled,[aria-disabled=true])]:text-dads-gray-300 [&:is(:disabled,[aria-disabled=true])]:checked:bg-current [&:is(:disabled,[aria-disabled=true])]:indeterminate:bg-current',
  focus:
    'focus:outline-4 focus:outline-offset-2 focus:outline-dads-black focus:ring-2 focus:ring-dads-yellow-300',
  // The official clip-path is drawn in a 14px box and scales from the physical top left.
  mark: 'before:hidden before:size-3.5 before:origin-top-left before:bg-dads-white checked-before:block indeterminate:before:block',
  shape:
    "checked-before:[clip-path:path('M5.6,11.2L12.65,4.15L11.25,2.75L5.6,8.4L2.75,5.55L1.35,6.95L5.6,11.2Z')] indeterminate:before:[clip-path:path('M2,6h10v2H2Z')]",
  forcedColors:
    'forced-colors:appearance-auto forced-colors:checked-before:hidden forced-colors:indeterminate:before:hidden',
};
