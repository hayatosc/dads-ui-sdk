import { bodyTypography } from './presets.styles';
import { cn } from '@dads-ui/styles/dads-cn';

export const styles = {
  root: 'm-0 w-fit dads-component-defaults data-full-width:w-full',
  imageArea: cn(
    'dads-framed-image',
    'block',
    'data-bordered:dads-outline-gray-420 data-bordered:-outline-offset-1',
    '[&:any-link]:dads-outline-blue-900 [&:any-link]:-outline-offset-1',
    'dads-hover-link:[outline-width:4px]',
    'dads-hover-link:-outline-offset-4',
    'dads-any-link-focus:dads-focus-outline',
    'dads-any-link-focus:outline-offset-2',
    'dads-any-link-focus:dads-focus-halo',
  ),
  caption: cn(
    'mx-0 mt-2 mb-10 px-6 py-2 text-dads-gray-700 contain-[inline-size]',
    bodyTypography,
    'data-[style=dashed]:border data-[style=dashed]:border-dashed',
    'data-[style=dashed]:border-dads-gray-700',
    'data-[style=solid]:border data-[style=solid]:border-solid',
    'data-[style=solid]:border-dads-gray-420',
  ),
};
