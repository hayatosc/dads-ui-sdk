import { cn } from 'cn';

export const styles = {
  root: cn(
    'dads-emergency-banner',
    'grid gap-y-2 border-6 border-solid border-dads-warning-orange-1',
    'bg-dads-white px-2.5 py-3.5 text-base font-normal text-dads-gray-800',
    'font-dads leading-[1.7] tracking-[0.02em]',
    'md:gap-y-4 md:p-6.5',
  ),
  header: 'dads-emergency-banner__header grid gap-y-2',
  heading: cn(
    'dads-emergency-banner__heading',
    'my-0 text-xl/normal font-bold [text-spacing-trim:trim-start]',
    'md:text-2xl',
  ),
  timestamp: 'dads-emergency-banner__timestamp block [text-autospace:normal]',
  body: cn(
    'dads-emergency-banner__body',
    'grid gap-y-2',
    '*:my-0',
    'md:gap-y-4 md:text-xl/normal md:tracking-[0.02em]',
  ),
  action: 'dads-emergency-banner__action pt-2 md:flex md:justify-center md:pt-3 md:pb-1',
  button: cn(
    'dads-emergency-banner__button',
    'relative box-border block w-full border-2 border-solid border-transparent',
    'rounded-[calc(var(--dads-radius-md)*1.5)] bg-dads-error-1 p-4.5',
    'text-center text-base leading-none font-bold tracking-[0.02em] text-dads-white',
    'no-underline',
    'md:w-fit md:min-w-1/2 md:rounded-[calc(var(--dads-radius-md)*2)] md:[border-width:4px] md:p-5',
    'hover:bg-dads-error-2 hover:underline hover:decoration-1',
    'hover:underline-offset-3',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    'after:absolute after:inset-0 after:border-2 after:border-solid after:border-dads-white',
    `after:rounded-[calc(var(--dads-radius-md)*1.25)]`,
    'md:after:rounded-[calc(var(--dads-radius-md)*1.5)] md:after:[border-width:4px]',
    'forced-after:inset-1 forced-after:[border-width:2px]',
    'forced-after:rounded-lg',
  ),
  buttonIcon: cn(
    `dads-emergency-banner__button-icon`,
    `inline-block`,
    `fill-current`,
    `align-[-0.15em] before:content-['_']`,
  ),
  buttonIconGlyph: 'dads-emergency-banner__button-icon-glyph block size-4',
};
