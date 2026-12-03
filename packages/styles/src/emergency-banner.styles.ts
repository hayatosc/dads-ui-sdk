import { cn } from 'cn';
import { focusOutline, focusHalo, styleHook, bodyRhythm } from './presets.styles';

export const styles = {
  root: cn(
    styleHook('dads-emergency-banner'),
    'grid gap-y-2 border-6 border-solid border-dads-warning-orange-1',
    'bg-dads-white px-2.5 py-3.5 text-base font-normal text-dads-gray-800',
    bodyRhythm,
    'md:gap-y-4 md:p-6.5',
  ),
  header: styleHook('dads-emergency-banner__header', 'grid gap-y-2'),
  heading: cn(
    styleHook('dads-emergency-banner__heading'),
    'my-0 text-xl/normal font-bold [text-spacing-trim:trim-start]',
    'md:text-2xl',
  ),
  timestamp: styleHook('dads-emergency-banner__timestamp', 'block [text-autospace:normal]'),
  body: cn(
    styleHook('dads-emergency-banner__body'),
    'grid gap-y-2',
    '*:my-0',
    'md:gap-y-4 md:text-xl/normal md:tracking-[0.02em]',
  ),
  action: styleHook(
    'dads-emergency-banner__action',
    'pt-2 md:flex md:justify-center md:pt-3 md:pb-1',
  ),
  button: cn(
    styleHook('dads-emergency-banner__button'),
    'relative box-border block w-full border-2 border-solid border-transparent',
    'rounded-[calc(var(--dads-radius-md)*1.5)] bg-dads-error-1 p-4.5',
    'text-center text-base font-bold tracking-[0.02em] text-dads-white',
    'leading-none',
    'no-underline',
    'md:w-fit md:min-w-1/2 md:rounded-[calc(var(--dads-radius-md)*2)] md:[border-width:4px] md:p-5',
    'hover:bg-dads-error-2 hover:underline hover:decoration-1',
    'hover:underline-offset-3',
    focusOutline,
    focusHalo,
    'after:absolute after:inset-0 after:border-2 after:border-solid after:border-dads-white',
    `after:rounded-[calc(var(--dads-radius-md)*1.25)]`,
    'md:after:rounded-[calc(var(--dads-radius-md)*1.5)] md:after:[border-width:4px]',
    'dads-forced-after:inset-1 dads-forced-after:[border-width:2px]',
    'dads-forced-after:rounded-lg',
  ),
  buttonIcon: cn(
    styleHook('dads-emergency-banner__button-icon'),
    `inline-block`,
    `fill-current`,
    `align-[-0.15em] before:content-['_']`,
  ),
  buttonIconGlyph: styleHook('dads-emergency-banner__button-icon-glyph', 'block size-4'),
};
