import { cn } from 'cn';

export type NoticeVariant = 'border-rounded' | 'border-solid' | 'fill-rounded' | 'fill-solid';
export function noticeClasses(
  color: 'gray' | 'light-blue',
  variant: NoticeVariant,
  className?: string,
) {
  const filled = variant.startsWith('fill-');
  const palette =
    color === 'light-blue'
      ? filled
        ? 'border-dads-light-blue-800 bg-dads-light-blue-50'
        : 'border-dads-light-blue-900'
      : filled
        ? 'border-dads-gray-420 bg-dads-gray-50'
        : 'border-dads-gray-536';
  return cn(
    styles.root,
    palette,
    variant.endsWith('-rounded') ? 'rounded-xl' : 'border-l-5 pl-3',
    className,
  );
}

export const styles = {
  root: 'dads-notice-block box-border border bg-dads-white px-4 py-3 font-dads text-base/[1.7] tracking-[0.02em] text-dads-gray-800 wrap-anywhere',
  header: [
    'dads-notice-block__header',
    'block mt-0 mb-1 mx-0 font-bold text-base leading-[1.7] tracking-[0.02em]',
    '[&>.dads-chip-label:first-child]:mr-1',
  ].join(' '),
  body: [
    'dads-notice-block__body',
    '[&>*:first-child]:mt-0!',
    '[&>*:last-child]:mb-0!',
    String.raw`[&_.dads-disclosure\_\_content]:mt-2`,
  ].join(' '),
};
