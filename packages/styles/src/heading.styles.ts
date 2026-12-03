import { styleHook } from './presets.styles';
import { cn } from 'cn';

const chipTop = cn('before:top-[calc(0.5lh-0.45em)]');

export function headingClasses(
  size: keyof typeof sizes,
  chip: boolean,
  hasShoulder: boolean,
  rule?: keyof typeof rules,
  className?: string,
) {
  const variant = sizes[size];
  return {
    ...parts,
    root: cn(
      parts.root,
      variant.title,
      chip && chipStyle,
      chip && (hasShoulder ? variant.chipTop : chipTop),
      rule && 'border-dads-key-900',
      rule && rules[rule],
      className,
    ),
    shoulder: cn(parts.shoulder, variant.shoulder),
  };
}

export const sizes = {
  64: {
    title: 'text-[4rem]/[1.4] tracking-normal',
    shoulder: 'text-[1.75rem]/normal tracking-[0.01em]',
    chipTop: 'before:top-1.75',
  },
  57: {
    title: 'text-[3.5625rem]/[1.4] tracking-normal',
    shoulder: 'text-2xl/normal tracking-[0.02em]',
    chipTop: 'before:top-1.5',
  },
  45: {
    title: 'text-[2.8125rem]/[1.4] tracking-normal',
    shoulder: 'text-[1.375rem]/normal tracking-[0.02em]',
    chipTop: 'before:top-[0.34375rem]',
  },
  36: {
    title: 'text-4xl/[1.4] tracking-[0.01em]',
    shoulder: 'text-xl/normal tracking-[0.02em]',
    chipTop: 'before:top-1.25',
  },
  32: {
    title: 'text-[2rem]/normal tracking-[0.01em]',
    shoulder: 'text-lg/[1.6] tracking-[0.02em]',
    chipTop: 'before:top-[0.3375rem]',
  },
  28: {
    title: 'text-[1.75rem]/normal tracking-[0.01em]',
    shoulder: 'text-base/[1.7] tracking-[0.02em]',
    chipTop: 'before:top-[0.35rem]',
  },
  24: {
    title: 'text-2xl/normal tracking-[0.02em]',
    shoulder: 'text-base/[1.7] tracking-[0.02em]',
    chipTop: 'before:top-[0.35rem]',
  },
  20: {
    title: 'text-xl/normal tracking-[0.02em]',
    shoulder: 'text-base/[1.7] tracking-[0.02em]',
    chipTop: 'before:top-[0.35rem]',
  },
  18: {
    title: 'text-lg/[1.6] tracking-[0.02em]',
    shoulder: 'text-base/[1.7] tracking-[0.02em]',
    chipTop: 'before:top-[0.35rem]',
  },
  16: {
    title: 'text-base/[1.7] tracking-[0.02em]',
    shoulder: 'text-base/[1.7] tracking-[0.02em]',
    chipTop: 'before:top-[0.35rem]',
  },
};

export const rules = {
  8: 'border-b-8 pb-8',
  6: 'border-b-6 pb-6',
  4: 'border-b-4 pb-4',
  2: 'border-b-2 pb-2',
};

export const chipStyle = cn(
  'relative ps-[0.833333em]',
  'before:absolute before:inset-s-0 before:bottom-[calc(0.5lh-0.55em)] before:w-[calc(1em/3)]',
  'before:bg-dads-key-900 forced-colors:before:bg-[CanvasText]',
);

export const parts = {
  root: styleHook('dads-heading', 'font-dads font-bold text-dads-gray-800'),
  icon: cn(
    styleHook('dads-heading__icon'),
    'me-[0.15em]',
    "after:content-['_'] [&_svg]:inline-block [&_svg]:size-[1.25em] [&_svg]:align-[-0.25em]",
  ),
  shoulder: styleHook('dads-heading__shoulder', 'm-0 font-bold'),
  heading: styleHook('dads-heading__heading', 'm-0 [font:inherit]'),
};
