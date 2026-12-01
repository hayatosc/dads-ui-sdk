import { cn } from 'cn';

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
      variant === 'color-chip'
        ? [
            // Inset-shadow offsets are physical; mirror them so the stripe stays on the start edge.
            'border-2 ps-6 inset-shadow-[8px_0_0_0] md:ps-10 md:inset-shadow-[16px_0_0_0] rtl:inset-shadow-[-8px_0_0_0] md:rtl:inset-shadow-[-16px_0_0_0]',
            palette.stripe,
          ]
        : 'rounded-xl border-3',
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
    'dads-notification-banner',
    'relative grid grid-cols-[1.5rem_1fr_auto] grid-rows-[minmax(2.25rem,auto)] gap-4',
    'bg-dads-white',
    'px-4 pt-2 pb-6',
    'font-dads text-base/[1.7] tracking-[0.02em] text-dads-gray-800',
    'md:grid-cols-[2.25rem_1fr_auto] md:gap-x-6 md:px-6 md:pt-6 md:pb-8',
    '[&_.dads-button]:w-auto',
  ),
  status: 'dads-notification-banner__status sr-only',
  icon: cn(
    'dads-notification-banner__icon',
    'size-7 max-h-none max-w-none justify-self-center pt-0.75',
    'md:-my-1 md:size-11 md:p-0',
    'forced-colors:text-current',
  ),
  heading:
    'dads-notification-banner__heading col-span-2 mt-0 mb-0 grid grid-cols-subgrid gap-[inherit]',
  headingText: cn(
    'dads-notification-banner__heading-text',
    'pt-0.75 text-[1.0625rem] leading-[1.7] font-bold text-dads-gray-900',
    'tracking-[0.02em]',
    'md:pt-0.5 md:text-xl/normal',
  ),
  close: cn(
    'dads-notification-banner__close',
    '-me-3 flex items-center gap-x-1 self-start rounded-lg border-0 bg-transparent',
    'border-none px-3 pt-1 pb-1.5 font-[inherit] text-dads-gray-900',
    'relative z-1 [font-size:inherit] leading-none [font-weight:inherit] tracking-[inherit] [font-style:inherit]',
    'hover:bg-dads-gray-50 hover:underline hover:decoration-1',
    'hover:underline-offset-3',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:bg-dads-yellow-300',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
  ),
  closeIcon: 'dads-notification-banner__close-icon mt-0.5 size-6',
  body: cn(
    'dads-notification-banner__body',
    'col-[1/4] -mt-1 grid gap-y-2 text-dads-gray-800',
    'md:col-[2/4] md:mt-0',
    '*:my-0',
  ),
  timestamp: 'dads-notification-banner__timestamp [&_time]:[text-autospace:normal]',
  actions: cn(
    'dads-notification-banner__actions',
    'col-[1/4] -mb-2 grid gap-2',
    'md:col-[2/4] md:grid-flow-col md:justify-end md:gap-4',
  ),
  link: cn(
    'dads-notification-banner__link',
    'flex min-h-12 min-w-24 items-center justify-center border-4 border-double px-4 py-2',
    'rounded-lg border-transparent bg-dads-key-900 text-dads-white',
    'leading-none font-bold no-underline',
    'hover:bg-dads-key-1000 hover:underline',
    'active:bg-dads-key-1200',
    `after:absolute after:inset-0 after:rounded-[inherit]`,
    'focus-after:[outline:4px_solid_var(--color-neutral-black)] focus-after:outline-offset-2',
  ),
};
