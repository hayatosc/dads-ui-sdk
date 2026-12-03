import { cn } from 'cn';
import {
  yellowFocusRing,
  styleHook,
  bodyInk,
  defineVariants,
  mediumActionDimensions,
} from './presets.styles';

const actionColors = {
  success: {
    '--color-key-900': 'var(--color-semantic-success-2)',
    '--color-key-1000': 'var(--color-primitive-green-1000)',
    '--color-key-1200': 'var(--color-primitive-green-1200)',
    '--color-key-200': 'var(--color-primitive-green-200)',
    '--color-key-300': 'var(--color-primitive-green-300)',
  },
  error: {
    '--color-key-900': 'var(--color-semantic-error-1)',
    '--color-key-1000': 'var(--color-primitive-red-1000)',
    '--color-key-1200': 'var(--color-primitive-red-1200)',
    '--color-key-200': 'var(--color-primitive-red-200)',
    '--color-key-300': 'var(--color-primitive-red-300)',
  },
  warning: {
    '--color-key-900': 'var(--color-semantic-warning-yellow-2)',
    '--color-key-1000': 'var(--color-primitive-yellow-1000)',
    '--color-key-1200': 'var(--color-primitive-yellow-1200)',
    '--color-key-200': 'var(--color-primitive-yellow-200)',
    '--color-key-300': 'var(--color-primitive-yellow-300)',
  },
  'info-1': {
    '--color-key-900': 'var(--color-primitive-blue-900)',
    '--color-key-1000': 'var(--color-primitive-blue-1000)',
    '--color-key-1200': 'var(--color-primitive-blue-1200)',
    '--color-key-200': 'var(--color-primitive-blue-200)',
    '--color-key-300': 'var(--color-primitive-blue-300)',
  },
  'info-2': {
    '--color-key-900': 'var(--color-neutral-solid-gray-800)',
    '--color-key-1000': 'var(--color-neutral-solid-gray-900)',
    '--color-key-1200': 'var(--color-neutral-black)',
    '--color-key-200': 'var(--color-neutral-solid-gray-200)',
    '--color-key-300': 'var(--color-neutral-solid-gray-300)',
  },
} as const;

export type BannerClasses = {
  root: string;
  icon: string;
  actions: string;
  actionStyle: (typeof actionColors)[keyof typeof actionColors];
};

const presentation = defineVariants(
  {
    standard: 'rounded-xl border-3',
    // Inset-shadow offsets are physical; mirror them so the stripe stays on the start edge.
    'color-chip': cn(
      'ps-6 md:ps-10',
      'border-2',
      'inset-shadow-[8px_0_0_0] md:inset-shadow-[16px_0_0_0]',
      'rtl:inset-shadow-[-8px_0_0_0] md:rtl:inset-shadow-[-16px_0_0_0]',
    ),
  },
  'standard',
);

export function bannerClasses(
  type: keyof typeof palettes,
  variant: 'standard' | 'color-chip',
  className?: string,
): BannerClasses {
  const palette = palettes[type];
  return {
    root: cn(
      styles.root,
      palette.border,
      presentation(variant),
      variant === 'color-chip' && palette.stripe,
      className,
    ),
    icon: cn(styles.icon, palette.icon),
    actions: styles.actions,
    actionStyle: actionColors[type],
  };
}

const palettes = {
  success: {
    border: 'border-dads-success-2',
    icon: 'text-dads-success-2',
    stripe: 'inset-shadow-dads-success-2',
  },
  error: {
    border: 'border-dads-error-1',
    icon: 'text-dads-error-1',
    stripe: 'inset-shadow-dads-error-1',
  },
  warning: {
    border: 'border-dads-warning-yellow-2',
    icon: 'text-dads-warning-yellow-2',
    stripe: 'inset-shadow-dads-yellow-400',
  },
  'info-1': {
    border: 'border-dads-blue-900',
    icon: 'text-dads-blue-900',
    stripe: 'inset-shadow-dads-blue-900',
  },
  'info-2': {
    border: 'border-dads-gray-536',
    icon: 'text-dads-gray-536',
    stripe: 'inset-shadow-dads-gray-536',
  },
};

export const styles = {
  root: cn(
    styleHook('dads-notification-banner'),
    'relative grid grid-cols-[1.5rem_1fr_auto] grid-rows-[minmax(2.25rem,auto)] gap-4',
    'bg-dads-white',
    'px-4 pt-2 pb-6',
    bodyInk,
    'md:grid-cols-[2.25rem_1fr_auto] md:gap-x-6 md:px-6 md:pt-6 md:pb-8',
    '[&_.dads-button]:w-auto',
  ),
  status: styleHook('dads-notification-banner__status', 'sr-only'),
  icon: cn(
    styleHook('dads-notification-banner__icon'),
    'size-7 max-h-none max-w-none justify-self-center pt-0.75',
    'md:-my-1 md:size-11 md:p-0',
    'forced-colors:text-current',
  ),
  heading: styleHook(
    'dads-notification-banner__heading',
    cn('col-span-2 mt-0 grid grid-cols-subgrid gap-[inherit]', 'mb-0'),
  ),
  headingText: cn(
    styleHook('dads-notification-banner__heading-text'),
    'pt-0.75 text-[1.0625rem] leading-[1.7] font-bold text-dads-gray-900',
    'tracking-[0.02em]',
    'md:pt-0.5 md:text-xl/normal',
  ),
  close: cn(
    styleHook('dads-notification-banner__close'),
    'relative z-1 -me-3 flex items-center gap-x-1 self-start px-3 pt-1 pb-1.5',
    'rounded-lg border-0 border-none bg-transparent text-dads-gray-900',
    'font-[inherit] [font-size:inherit] leading-none [font-weight:inherit] tracking-[inherit] [font-style:inherit]',
    'hover:bg-dads-gray-50 hover:underline hover:decoration-1',
    'hover:underline-offset-3',
    yellowFocusRing,
  ),
  closeIcon: styleHook('dads-notification-banner__close-icon', 'mt-0.5 size-6'),
  body: cn(
    styleHook('dads-notification-banner__body'),
    'col-[1/4] -mt-1 grid gap-y-2 text-dads-gray-800',
    'md:col-[2/4] md:mt-0',
    '*:my-0',
  ),
  timestamp: styleHook('dads-notification-banner__timestamp', '[&_time]:[text-autospace:normal]'),
  actions: cn(
    styleHook('dads-notification-banner__actions'),
    'col-[1/4] -mb-2 grid gap-2',
    'md:col-[2/4] md:grid-flow-col md:justify-end md:gap-4',
  ),
  link: cn(
    styleHook('dads-notification-banner__link'),
    mediumActionDimensions,
    'flex items-center justify-center border-4 border-double',
    'rounded-lg border-transparent bg-dads-key-900 text-dads-white',
    'leading-none font-bold no-underline',
    'hover:bg-dads-key-1000 hover:underline',
    'active:bg-dads-key-1200',
    `after:absolute after:inset-0 after:rounded-[inherit]`,
    'dads-focus-after:[outline:4px_solid_var(--color-neutral-black)] dads-focus-after:outline-offset-2',
  ),
};
