import { cn } from 'cn';

export const styles = {
  root: cn(
    'dads-textarea',
    'block text-base/[1.7] font-normal text-dads-gray-800',
    'font-dads tracking-[0.02em]',
    String.raw`before:-mb-4 before:block before:h-0 before:pt-4 before:content-['\200B']`,
  ),
  textarea: cn(
    'dads-textarea__textarea',
    'box-border block max-w-full border border-solid border-dads-gray-600',
    'rounded-lg bg-dads-white p-4 text-dads-gray-900',
    'font-[inherit] [font-size:inherit] leading-[inherit] [font-weight:inherit] [font-style:inherit]',
    'resize-y tracking-[normal]',
    '[&:read-only:not(:disabled,[aria-disabled=true])]:border-dashed',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    'hover-writable:border-dads-black',
    '[:user-invalid,[aria-invalid=true]]:border-dads-error-1',
    'hover-invalid:border-dads-red-1000',
    '[:disabled,[aria-disabled=true]]:border-dads-gray-300',
    '[:disabled,[aria-disabled=true]]:bg-dads-gray-50',
    '[:disabled,[aria-disabled=true]]:text-dads-gray-420',
    '[:disabled,[aria-disabled=true]]:resize-none',
    'disabled-hover:border-dads-gray-300',
    'disabled-hover:bg-dads-gray-50',
    'disabled-hover:text-dads-gray-420',
    'disabled-hover:resize-none',
    'forced-disabled:border-[GrayText] forced-disabled:text-[GrayText]',
    'forced-disabled-hover:border-[GrayText] forced-disabled-hover:text-[GrayText]',
  ),
  counter: cn(
    'dads-textarea__counter',
    'mt-2 block text-base leading-none tracking-[0.02em] text-dads-gray-600',
    'data-exceeded:text-dads-error-1',
  ),
};

export const parts = {
  span: 'sr-only',
};
