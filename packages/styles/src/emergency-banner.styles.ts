import { cn } from '@dads-ui/styles/dads-cn';
import { focusOutline, focusHalo, bodyRhythm } from './presets.styles';

export const styles = {
  root: cn(
    'dads-component-defaults',
    'grid gap-y-2 border-6 border-solid border-dads-warning-orange-1',
    'bg-dads-white px-2.5 py-3.5 text-base font-normal text-dads-gray-800',
    bodyRhythm,
    'md:gap-y-4 md:p-6.5',
  ),
  header: 'grid gap-y-2',
  heading: cn('my-0 text-dads-20/dads-150 font-bold dads-trim-start', 'md:text-2xl'),
  timestamp: 'block dads-autospace-normal',
  body: cn('grid gap-y-2', '*:my-0', 'md:gap-y-4 md:text-dads-20/dads-150 md:tracking-[0.02em]'),
  action: 'pt-2 md:flex md:justify-center md:pt-3 md:pb-1',
  button: cn(
    'relative box-border block w-full border-2 border-solid border-transparent',
    'rounded-dads-12 bg-dads-error-1 p-4.5',
    'text-center text-base font-bold tracking-[0.02em] text-dads-white',
    'leading-none',
    'no-underline',
    'md:w-fit md:min-w-1/2 md:rounded-dads-16 md:border-4 md:p-5',
    'hover:bg-dads-error-2 hover:underline hover:decoration-1',
    'hover:underline-offset-3',
    focusOutline,
    focusHalo,
    'after:absolute after:inset-0 after:border-2 after:border-solid after:border-dads-white',
    `after:rounded-[calc(var(--border-radius-8)*1.25)]`,
    'md:after:rounded-dads-12 md:after:border-4',
    'dads-forced-after:inset-1 dads-forced-after:border-2',
    'dads-forced-after:rounded-dads-8',
  ),
  buttonIcon: cn(`inline-block`, `fill-current`, `align-[-0.15em] before:content-['_']`),
  buttonIconGlyph: 'block size-4',
};
