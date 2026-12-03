import { styleHook, bodyInk, defineVariants } from './presets.styles';
import { cn } from 'cn';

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
  shape: defineVariants({ rounded: 'rounded-xl', solid: 'border-s-5 ps-3' }, 'rounded'),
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
    styleHook('dads-notice-block'),
    'box-border',
    'border bg-dads-white',
    'px-4 py-3',
    bodyInk,
    'wrap-anywhere',
  ),
  header: cn(
    styleHook('dads-notice-block__header'),
    'mx-0 mt-0 mb-1 block text-base/[1.7] font-bold tracking-[0.02em]',
    '[&>.dads-chip-label:first-child]:me-1',
  ),
  body: cn(
    styleHook('dads-notice-block__body'),
    '[&>*:first-child]:mt-0!',
    '[&>*:last-child]:mb-0!',
    String.raw`[&_.dads-disclosure\_\_content]:mt-2`,
  ),
};
