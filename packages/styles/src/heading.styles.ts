import { cn } from '@dads-ui/styles/dads-cn';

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
    title: 'text-dads-64/dads-140 tracking-normal',
    shoulder: 'text-dads-28/dads-150 tracking-[0.01em]',
    chipTop: 'before:top-1.75',
  },
  57: {
    title: 'text-dads-57/dads-140 tracking-normal',
    shoulder: 'text-dads-24/dads-150 tracking-[0.02em]',
    chipTop: 'before:top-1.5',
  },
  45: {
    title: 'text-dads-45/dads-140 tracking-normal',
    shoulder: 'text-dads-22/dads-150 tracking-[0.02em]',
    chipTop: 'before:top-[0.34375rem]',
  },
  36: {
    title: 'text-dads-36/dads-140 tracking-[0.01em]',
    shoulder: 'text-dads-20/dads-150 tracking-[0.02em]',
    chipTop: 'before:top-1.25',
  },
  32: {
    title: 'text-dads-32/dads-150 tracking-[0.01em]',
    shoulder: 'text-dads-18/dads-160 tracking-[0.02em]',
    chipTop: 'before:top-[0.3375rem]',
  },
  28: {
    title: 'text-dads-28/dads-150 tracking-[0.01em]',
    shoulder: 'text-dads-16/dads-170 tracking-[0.02em]',
    chipTop: 'before:top-[0.35rem]',
  },
  24: {
    title: 'text-dads-24/dads-150 tracking-[0.02em]',
    shoulder: 'text-dads-16/dads-170 tracking-[0.02em]',
    chipTop: 'before:top-[0.35rem]',
  },
  20: {
    title: 'text-dads-20/dads-150 tracking-[0.02em]',
    shoulder: 'text-dads-16/dads-170 tracking-[0.02em]',
    chipTop: 'before:top-[0.35rem]',
  },
  18: {
    title: 'text-dads-18/dads-160 tracking-[0.02em]',
    shoulder: 'text-dads-16/dads-170 tracking-[0.02em]',
    chipTop: 'before:top-[0.35rem]',
  },
  16: {
    title: 'text-dads-16/dads-170 tracking-[0.02em]',
    shoulder: 'text-dads-16/dads-170 tracking-[0.02em]',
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
  root: 'font-dads font-bold dads-component-defaults text-dads-gray-800',
  icon: cn(
    'me-[0.15em]',
    "after:content-['_'] [&_svg]:inline-block [&_svg]:size-[1.25em] [&_svg]:align-[-0.25em]",
  ),
  shoulder: 'm-0 font-bold',
  heading: 'm-0 [font:inherit]',
};
