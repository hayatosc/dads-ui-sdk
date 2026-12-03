import { defineVariants } from './presets.styles';
import { cn } from 'cn';

export function listClasses(
  spacing: keyof typeof spacingClasses,
  fixedNumbers: boolean,
  className?: string,
) {
  return cn(parts.root, spacingVariant(spacing), fixedNumbers && numbered, className);
}

export const spacingClasses = {
  0: 'dads-child-li:py-0 dads-child-li-ul:my-0',
  4: 'dads-child-li:py-1 dads-child-li-ul:mt-1 dads-child-li-ul:-mb-1',
  8: 'dads-child-li:py-2 dads-child-li-ul:mt-2 dads-child-li-ul:-mb-2',
  12: 'dads-child-li:py-3 dads-child-li-ul:mt-3 dads-child-li-ul:-mb-3',
};

export const listDefaults = { spacing: 4 } as const;
const spacingVariant = defineVariants(spacingClasses, listDefaults.spacing);

export const numbered = cn(
  'list-none ps-0 dads-child-li:ps-8 dads-child-li-a-only-child:-ms-8 dads-child-li-a-only-child:ps-8',
  'dads-child-li-span-first-child:-ms-8 dads-child-li-span-first-child:inline-block dads-child-li-span-first-child:min-w-8 dads-child-li-span-first-child:whitespace-nowrap',
  'dads-child-li-a-only-child-span-first-child:-ms-8 dads-child-li-a-only-child-span-first-child:inline-block dads-child-li-a-only-child-span-first-child:min-w-8 dads-child-li-a-only-child-span-first-child:whitespace-nowrap dads-child-li-a-only-child-span-first-child:[text-decoration:inherit]',
);

export const parts = {
  root: 'my-0 [list-style-type:revert] ps-8 dads-component-defaults',
};
