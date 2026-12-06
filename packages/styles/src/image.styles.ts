import { bodyTypography } from './presets.styles';
import { cn } from '@dads-ui/styles/dads-cn';

export const styles = {
  root: 'm-0 w-fit dads-component-defaults data-full-width:w-full',
  imageArea: cn(
    'dads-framed-image',
    'block',
    'data-bordered:[outline:1px_solid_var(--color-neutral-solid-gray-420)] data-bordered:-outline-offset-1',
    '[&:any-link]:[outline:1px_solid_var(--color-primitive-blue-900)] [&:any-link]:-outline-offset-1',
    'dads-hover-link:outline-4',
    'dads-hover-link:-outline-offset-4',
    'dads-any-link-focus:dads-focus-outline',
    'dads-any-link-focus:outline-offset-2',
    'dads-any-link-focus:dads-focus-halo',
  ),
  caption: cn(
    'mx-0 mt-2 mb-10 px-6 py-2 text-solid-gray-700 contain-[inline-size]',
    bodyTypography,
    'data-[style=dashed]:border data-[style=dashed]:border-dashed',
    'data-[style=dashed]:border-solid-gray-700',
    'data-[style=solid]:border data-[style=solid]:border-solid',
    'data-[style=solid]:border-solid-gray-420',
  ),
};
