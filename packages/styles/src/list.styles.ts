import { defineVariants } from './presets.styles';
import { cn } from '@dads-ui/styles/dads-cn';

export function listClasses(
  spacing: keyof typeof spacingClasses,
  fixedNumbers: boolean,
  className?: string,
) {
  return cn(parts.root, spacingVariant(spacing), fixedNumbers && numbered, className);
}

export const spacingClasses = {
  0: '[&>li]:py-0 [&>li>ul]:my-0',
  4: '[&>li]:py-1 [&>li>ul]:mt-1 [&>li>ul]:-mb-1',
  8: '[&>li]:py-2 [&>li>ul]:mt-2 [&>li>ul]:-mb-2',
  12: '[&>li]:py-3 [&>li>ul]:mt-3 [&>li>ul]:-mb-3',
};

export const listDefaults = { spacing: 4 } as const;
const spacingVariant = defineVariants(spacingClasses, listDefaults.spacing);

export const numbered = cn(
  'list-none ps-0 [&>li]:ps-8 [&>li>a:only-child]:-ms-8 [&>li>a:only-child]:ps-8',
  '[&>li>span:first-child]:-ms-8 [&>li>span:first-child]:inline-block [&>li>span:first-child]:min-w-8 [&>li>span:first-child]:whitespace-nowrap',
  '[&>li>a:only-child>span:first-child]:-ms-8 [&>li>a:only-child>span:first-child]:inline-block [&>li>a:only-child>span:first-child]:min-w-8 [&>li>a:only-child>span:first-child]:whitespace-nowrap [&>li>a:only-child>span:first-child]:[text-decoration:inherit]',
);

export const parts = {
  root: 'my-0 [list-style-type:revert] ps-8 dads-component-defaults',
};
