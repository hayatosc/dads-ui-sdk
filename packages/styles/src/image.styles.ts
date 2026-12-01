import { cn } from 'cn';

export const styles = {
  root: 'dads-image m-0 w-fit data-full-width:w-full',
  imageArea: cn(
    'dads-image__image-area',
    '[.dads-image[data-full-width]_&_img]:w-full',
    'block',
    'data-bordered:[outline:1px_solid_var(--color-neutral-solid-gray-420)] data-bordered:-outline-offset-1',
    '[&:any-link]:[outline:1px_solid_var(--color-primitive-blue-900)] [&:any-link]:-outline-offset-1',
    'hover-link:[outline-width:4px]',
    'hover-link:-outline-offset-4',
    'any-link-focus:[outline:0.25rem_solid_var(--color-neutral-black)]',
    'any-link-focus:outline-offset-2',
    'any-link-focus:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    '[&_img]:block [&_img]:h-auto [&_img]:max-w-full',
  ),
  caption: cn(
    'dads-image__caption',
    'mx-0 mt-2 mb-10 px-6 py-2 text-dads-gray-700 contain-[inline-size]',
    'font-dads text-base/[1.7] font-normal tracking-[0.02em]',
    'data-[style=dashed]:border data-[style=dashed]:border-dashed',
    'data-[style=dashed]:border-dads-gray-700',
    'data-[style=solid]:border data-[style=solid]:border-solid',
    'data-[style=solid]:border-dads-gray-420',
  ),
};
