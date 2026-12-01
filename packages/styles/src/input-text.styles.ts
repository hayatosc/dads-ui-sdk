import { cn } from 'cn';

export const styles = {
  root: cn(
    'dads-input-text',
    'block text-base/[1.7] font-normal text-dads-gray-800',
    'font-dads tracking-[0.02em]',
  ),
  input: cn(
    'dads-input-text__input',
    'box-border max-w-full border border-solid border-dads-gray-600',
    'rounded-lg bg-dads-white px-4 py-3 text-dads-gray-900',
    'font-[inherit] [font-size:inherit] leading-none [font-weight:inherit] [font-style:inherit]',
    'tracking-[normal]',
    'data-[size=sm]:h-10',
    'data-[size=md]:h-12',
    'data-[size=lg]:h-14',
    '[&:read-only:not(:disabled,[aria-disabled=true])]:border-dashed',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    'hover-writable:border-dads-black',
    '[:user-invalid,[aria-invalid=true]]:border-dads-error-1',
    'hover-invalid:border-dads-red-1000',
    '[:disabled,[aria-disabled=true]]:border-dads-gray-300',
    '[:disabled,[aria-disabled=true]]:bg-dads-gray-50',
    '[:disabled,[aria-disabled=true]]:text-dads-gray-420',
    'disabled-hover:border-dads-gray-300',
    'disabled-hover:bg-dads-gray-50',
    'disabled-hover:text-dads-gray-420',
    'forced-disabled:border-[GrayText] forced-disabled:text-[GrayText]',
    'forced-disabled-hover:border-[GrayText] forced-disabled-hover:text-[GrayText]',
  ),
};
