import { bodyInk, defineVariants } from './presets.styles';
import { cn } from '@dads-ui/styles/dads-cn';

export type NoticeVariant = 'border-rounded' | 'border-solid' | 'fill-rounded' | 'fill-solid';

const variants = {
  palette: {
    gray: defineVariants(
      { fill: 'border-dads-gray-420 bg-dads-gray-50', border: 'border-dads-gray-536' },
      'border',
    ),
    'light-blue': defineVariants(
      {
        fill: 'border-dads-light-blue-800 bg-dads-light-blue-50',
        border: 'border-dads-light-blue-900',
      },
      'border',
    ),
  },
  shape: defineVariants({ rounded: 'rounded-dads-12', solid: 'border-s-5 ps-3' }, 'rounded'),
};
export function noticeClasses(
  color: 'gray' | 'light-blue',
  variant: NoticeVariant,
  className?: string,
) {
  const fill = variant.startsWith('fill-') ? 'fill' : undefined;
  const shape = variant.endsWith('-rounded') ? undefined : 'solid';
  return cn(styles.root, variants.palette[color](fill), variants.shape(shape), className);
}

export const styles = {
  root: cn(
    'dads-component-defaults',
    'box-border',
    'border bg-dads-white',
    'px-4 py-3',
    bodyInk,
    'wrap-anywhere',
  ),
  header: cn(
    'mx-0 mt-0 mb-1 block text-dads-16/dads-170 font-bold tracking-[0.02em]',
    '[&>span[data-style][data-color]:first-child]:me-1',
  ),
  body: cn('[&>*:first-child]:mt-0!', '[&>*:last-child]:mb-0!', '[&_details>div]:mt-2'),
};
