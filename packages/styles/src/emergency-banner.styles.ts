import { cn } from '@dads-ui/styles/dads-cn';
import { focusOutline, focusHalo, bodyTypography } from './presets.styles';

export const styles = {
  root: cn(
    'dads-component-defaults',
    'grid gap-y-2 border-6 border-solid border-warning-orange-1',
    'bg-white px-2.5 py-3.5 text-solid-gray-800',
    bodyTypography,
    'md:gap-y-4 md:p-6.5',
  ),
  header: 'grid gap-y-2',
  heading: cn('my-0 text-std-20B-150 dads-trim-start', 'md:text-std-24B-150'),
  timestamp: 'block dads-autospace-normal',
  body: cn('grid gap-y-2', '*:my-0', 'md:gap-y-4 md:text-std-20N-150'),
  action: 'pt-2 md:flex md:justify-center md:pt-3 md:pb-1',
  button: cn(
    'relative box-border block w-full border-2 border-solid border-transparent',
    'rounded-12 bg-error-1 p-4.5',
    'text-center text-oln-16B-100 text-white',
    'no-underline',
    'md:w-fit md:min-w-1/2 md:rounded-16 md:border-4 md:p-5',
    'hover:bg-error-2 hover:underline hover:decoration-1',
    'hover:underline-offset-3',
    focusOutline,
    focusHalo,
    'after:absolute after:inset-0 after:border-2 after:border-solid after:border-white',
    `after:rounded-[calc(var(--border-radius-8)*1.25)]`,
    'md:after:rounded-12 md:after:border-4',
    'dads-forced-after:inset-1 dads-forced-after:border-2',
    'dads-forced-after:rounded-8',
  ),
  buttonIcon: cn(`inline-block`, `fill-current`, `align-[-0.15em] before:content-['_']`),
  buttonIconGlyph: 'block size-4',
};
