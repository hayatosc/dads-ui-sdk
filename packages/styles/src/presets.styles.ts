import { cn } from 'cn';

export function defineVariants<const Key extends string | number>(
  variants: Record<Key, string>,
  defaultVariant: NoInfer<Key>,
): (variant?: Key) => string {
  return (variant = defaultVariant) => variants[variant];
}

export const choiceValidity = defineVariants(
  {
    invalid: cn(
      'border-dads-error-1 text-dads-error-1',
      'dads-enabled-hover:border-dads-red-1000 dads-enabled-hover:text-dads-red-1000',
    ),
    valid: cn(
      'border-dads-gray-600 text-dads-key-900',
      'dads-enabled-hover:border-dads-black dads-enabled-hover:text-dads-key-1100',
    ),
  },
  'valid',
);

export const choiceFocus = cn(
  'focus:ring-2 focus:ring-dads-yellow-300 focus:outline-4 focus:outline-offset-2 focus:outline-dads-black',
);

export function styleHook(hook: `dads-${string}`, utilities?: string): string {
  return utilities ? `${hook} ${utilities}` : hook;
}

export const mediumActionDimensions = cn('min-h-12 min-w-24 px-4 py-2');

export const linkHover = cn('hover:text-dads-blue-900 hover:decoration-3');

export const linkActive = cn('active:text-dads-orange-800 active:decoration-1');

export const hoverText = cn('hover:bg-dads-gray-50 hover:underline hover:underline-offset-3');

export const focusOutline = cn(
  'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
);

export const focusSurface = cn('focus-visible:rounded-sm focus-visible:bg-dads-yellow-300');

export const focusHalo = cn(
  'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
);

export const yellowFocusRing = cn(focusOutline, 'focus-visible:bg-dads-yellow-300', focusHalo);

export const borderedSurface = cn('border border-solid border-dads-gray-420 bg-dads-white');

export const trackedFont = cn('font-dads tracking-[0.02em]');

export const bodyRhythm = cn(trackedFont, 'leading-[1.7]');

export const fieldLabel = cn('block text-base/[1.7] font-normal text-dads-gray-800');

export const inheritedControlFont = cn(
  'font-[inherit] [font-size:inherit] leading-[inherit] [font-weight:inherit] [font-style:inherit]',
);

export const bodyTypography = cn(trackedFont, 'text-base/[1.7] font-normal');

export const bodyInk = cn(trackedFont, 'text-base/[1.7] text-dads-gray-800');

export const fixedFocusOutline = cn(
  'focus-visible:[outline:4px_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
);

export const fixedFocusRing = cn(
  fixedFocusOutline,
  'focus-visible:[box-shadow:0_0_0_2px_var(--color-primitive-yellow-300)]',
);

export const invalidFieldBorder = cn(
  '[:user-invalid,[aria-invalid=true]]:border-dads-error-1',
  'dads-hover-invalid:border-dads-red-1000',
);

export const disabledFieldColors = cn(
  '[:disabled,[aria-disabled=true]]:border-dads-gray-300',
  '[:disabled,[aria-disabled=true]]:bg-dads-gray-50',
  '[:disabled,[aria-disabled=true]]:text-dads-gray-420',
);

export const disabledFieldHoverColors = cn(
  'dads-disabled-hover:border-dads-gray-300',
  'dads-disabled-hover:bg-dads-gray-50',
  'dads-disabled-hover:text-dads-gray-420',
);

export const forcedDisabledField = cn(
  'dads-forced-disabled:border-[GrayText] dads-forced-disabled:text-[GrayText]',
  'dads-forced-disabled-hover:border-[GrayText] dads-forced-disabled-hover:text-[GrayText]',
);
