import { cn } from '@dads-ui/styles/dads-cn';

export function defineVariants<const Key extends string | number>(
  variants: Record<Key, string>,
  defaultVariant: NoInfer<Key>,
): (variant?: Key) => string {
  return (variant = defaultVariant) => variants[variant];
}

export const choiceValidity = defineVariants(
  {
    invalid: cn(
      'border-error-1 text-error-1',
      'dads-enabled-hover:border-red-1000 dads-enabled-hover:text-red-1000',
    ),
    valid: cn(
      'border-solid-gray-600 text-key-900',
      'dads-enabled-hover:border-black dads-enabled-hover:text-key-1100',
    ),
  },
  'valid',
);

export const choiceFocus = cn(
  'focus:ring-2 focus:ring-yellow-300 focus:outline-4 focus:outline-offset-2 focus:outline-black',
);

export const mediumActionDimensions = cn('min-h-12 min-w-24 px-4 py-2');

export const linkHover = cn('hover:text-blue-900 hover:decoration-3');

export const linkActive = cn('active:text-orange-800 active:decoration-1');

export const hoverText = cn('hover:bg-solid-gray-50 hover:underline hover:underline-offset-3');

export const focusOutline = cn('focus-visible:dads-focus-outline focus-visible:outline-offset-2');

export const focusSurface = cn('focus-visible:rounded-4 focus-visible:bg-yellow-300');

export const focusHalo = cn('focus-visible:dads-focus-halo');

export const yellowFocusRing = cn(focusOutline, 'focus-visible:bg-yellow-300', focusHalo);

export const borderedSurface = cn('border border-solid border-solid-gray-420 bg-white');

export const fieldLabel = cn('block font-sans text-std-16N-170 text-solid-gray-800');

export const inheritedControlFont = cn(
  'font-[inherit] [font-size:inherit] leading-[inherit] [font-weight:inherit] [font-style:inherit]',
);

export const bodyTypography = cn('font-sans text-std-16N-170');

export const bodyInk = cn(bodyTypography, 'text-solid-gray-800');

export const fixedFocusOutline = cn(
  'focus-visible:dads-focus-outline-fixed focus-visible:outline-offset-2',
);

export const fixedFocusRing = cn(fixedFocusOutline, 'focus-visible:dads-focus-halo-fixed');

export const invalidFieldBorder = cn(
  '[:user-invalid,[aria-invalid=true]]:border-error-1',
  'dads-hover-invalid:border-red-1000',
);

export const disabledFieldColors = cn(
  '[:disabled,[aria-disabled=true]]:border-solid-gray-300',
  '[:disabled,[aria-disabled=true]]:bg-solid-gray-50',
  '[:disabled,[aria-disabled=true]]:text-solid-gray-420',
);

export const disabledFieldHoverColors = cn(
  'dads-disabled-hover:border-solid-gray-300',
  'dads-disabled-hover:bg-solid-gray-50',
  'dads-disabled-hover:text-solid-gray-420',
);

export const forcedDisabledField = cn(
  'dads-forced-disabled:border-[GrayText] dads-forced-disabled:text-[GrayText]',
  'dads-forced-disabled-hover:border-[GrayText] dads-forced-disabled-hover:text-[GrayText]',
);
