import { cn } from 'cn';

export function bannerClasses(
  type: keyof typeof palettes,
  variant: 'standard' | 'color-chip',
  className?: string,
) {
  const palette = palettes[type];
  return {
    root: cn(
      styles.root,
      palette.border,
      variant === 'color-chip'
        ? [
            'border-2 pl-6 inset-shadow-[8px_0_0_0] md:pl-10 md:inset-shadow-[16px_0_0_0]',
            palette.stripe,
          ]
        : 'rounded-xl border-3',
      className,
    ),
    icon: cn(styles.icon, palette.icon),
    actions: cn(styles.actions, palette.actions),
  };
}

const palettes = {
  success: {
    border: 'border-dads-success-2',
    icon: 'text-dads-success-2',
    stripe: 'inset-shadow-dads-success-2',
    actions:
      '[--color-key-900:var(--color-semantic-success-2)] [--color-key-1000:var(--color-primitive-green-1000)] [--color-key-1200:var(--color-primitive-green-1200)] [--color-key-200:var(--color-primitive-green-200)] [--color-key-300:var(--color-primitive-green-300)]',
  },
  error: {
    border: 'border-dads-error-1',
    icon: 'text-dads-error-1',
    stripe: 'inset-shadow-dads-error-1',
    actions:
      '[--color-key-900:var(--color-semantic-error-1)] [--color-key-1000:var(--color-primitive-red-1000)] [--color-key-1200:var(--color-primitive-red-1200)] [--color-key-200:var(--color-primitive-red-200)] [--color-key-300:var(--color-primitive-red-300)]',
  },
  warning: {
    border: 'border-dads-warning-yellow-2',
    icon: 'text-dads-warning-yellow-2',
    stripe: 'inset-shadow-dads-yellow-400',
    actions:
      '[--color-key-900:var(--color-semantic-warning-yellow-2)] [--color-key-1000:var(--color-primitive-yellow-1000)] [--color-key-1200:var(--color-primitive-yellow-1200)] [--color-key-200:var(--color-primitive-yellow-200)] [--color-key-300:var(--color-primitive-yellow-300)]',
  },
  'info-1': {
    border: 'border-dads-blue-900',
    icon: 'text-dads-blue-900',
    stripe: 'inset-shadow-dads-blue-900',
    actions:
      '[--color-key-900:var(--color-primitive-blue-900)] [--color-key-1000:var(--color-primitive-blue-1000)] [--color-key-1200:var(--color-primitive-blue-1200)] [--color-key-200:var(--color-primitive-blue-200)] [--color-key-300:var(--color-primitive-blue-300)]',
  },
  'info-2': {
    border: 'border-dads-gray-536',
    icon: 'text-dads-gray-536',
    stripe: 'inset-shadow-dads-gray-536',
    actions:
      '[--color-key-900:var(--color-neutral-solid-gray-800)] [--color-key-1000:var(--color-neutral-solid-gray-900)] [--color-key-1200:var(--color-neutral-black)] [--color-key-200:var(--color-neutral-solid-gray-200)] [--color-key-300:var(--color-neutral-solid-gray-300)]',
  },
};

export const styles = {
  root: 'dads-notification-banner relative grid grid-cols-[1.5rem_1fr_auto] grid-rows-[minmax(2.25rem,auto)] gap-4 bg-dads-white px-4 pt-2 pb-6 font-dads text-base/[1.7] tracking-[0.02em] text-dads-gray-800 md:grid-cols-[2.25rem_1fr_auto] md:gap-x-6 md:px-6 md:pt-6 md:pb-8 [&_.dads-button]:w-auto',
  status: 'dads-notification-banner__status sr-only',
  icon: [
    'dads-notification-banner__icon',
    'justify-self-center size-7 max-w-none max-h-none pt-0.75',
    'md:-mt-1 md:-mb-1 md:size-11 md:p-0',
    'forced-colors:text-current',
  ].join(' '),
  heading:
    'dads-notification-banner__heading col-span-2 mt-0 mb-0 grid grid-cols-subgrid gap-[inherit]',
  headingText: [
    'dads-notification-banner__heading-text',
    'pt-0.75 text-dads-gray-900 font-bold text-[1.0625rem] leading-[1.7]',
    'tracking-[0.02em]',
    'md:pt-0.5 md:text-xl md:leading-normal',
  ].join(' '),
  close: [
    'dads-notification-banner__close',
    '-mr-3 flex self-start items-center gap-x-1 bg-transparent rounded-lg border-0',
    'border-none pt-1 pr-3 pb-1.5 pl-3 text-dads-gray-900 [font-family:inherit]',
    '[font-size:inherit] [font-weight:inherit] leading-none [font-style:inherit] tracking-[inherit] relative z-1',
    'hover:bg-dads-gray-50 hover:underline hover:decoration-1',
    'hover:underline-offset-3',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:bg-dads-yellow-300',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
  ].join(' '),
  closeIcon: 'dads-notification-banner__close-icon mt-0.5 size-6',
  body: [
    'dads-notification-banner__body',
    '-mt-1 grid gap-y-2 col-[1_/_4] text-dads-gray-800',
    'md:mt-0 md:col-[2_/_4]',
    '[&>*]:mt-0 [&>*]:mb-0',
  ].join(' '),
  timestamp: 'dads-notification-banner__timestamp [&_time]:[text-autospace:normal]',
  actions: [
    'dads-notification-banner__actions',
    '-mb-2 grid gap-2 col-[1_/_4]',
    'md:grid-flow-col md:gap-4 md:col-[2_/_4] md:justify-end',
  ].join(' '),
  link: [
    'dads-notification-banner__link',
    'flex justify-center items-center min-h-12 min-w-24 py-2 px-4 border-4 border-double',
    'border-transparent rounded-lg bg-dads-key-900 text-dads-white',
    'no-underline font-bold leading-none',
    'hover:bg-dads-key-1000 hover:underline',
    'active:bg-dads-key-1200',
    `after:content-[''] after:absolute after:inset-0 after:rounded-[inherit]`,
    'focus-visible:after:[outline:4px_solid_var(--color-neutral-black)] focus-visible:after:outline-offset-2',
  ].join(' '),
};
