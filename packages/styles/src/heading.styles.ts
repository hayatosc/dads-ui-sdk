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
      rule && 'border-key-900',
      rule && rules[rule],
      className,
    ),
    shoulder: cn(parts.shoulder, variant.shoulder),
  };
}

export const sizes = {
  64: {
    title: 'text-dsp-64B-140',
    shoulder: 'text-std-28B-150',
    chipTop: 'before:top-1.75',
  },
  57: {
    title: 'text-dsp-57B-140',
    shoulder: 'text-std-24B-150',
    chipTop: 'before:top-1.5',
  },
  45: {
    title: 'text-std-45B-140',
    shoulder: 'text-std-22B-150',
    chipTop: 'before:top-[0.34375rem]',
  },
  36: {
    title: 'text-std-36B-140',
    shoulder: 'text-std-20B-150',
    chipTop: 'before:top-1.25',
  },
  32: {
    title: 'text-std-32B-150',
    shoulder: 'text-std-18B-160',
    chipTop: 'before:top-[0.3375rem]',
  },
  28: {
    title: 'text-std-28B-150',
    shoulder: 'text-std-16B-170',
    chipTop: 'before:top-[0.35rem]',
  },
  24: {
    title: 'text-std-24B-150',
    shoulder: 'text-std-16B-170',
    chipTop: 'before:top-[0.35rem]',
  },
  20: {
    title: 'text-std-20B-150',
    shoulder: 'text-std-16B-170',
    chipTop: 'before:top-[0.35rem]',
  },
  18: {
    title: 'text-std-18B-160',
    shoulder: 'text-std-16B-170',
    chipTop: 'before:top-[0.35rem]',
  },
  16: {
    title: 'text-std-16B-170',
    shoulder: 'text-std-16B-170',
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
  'before:bg-key-900 forced-colors:before:bg-[CanvasText]',
);

export const parts = {
  root: 'font-sans dads-component-defaults text-solid-gray-800',
  icon: cn(
    'me-[0.15em]',
    "after:content-['_'] [&_svg]:inline-block [&_svg]:size-[1.25em] [&_svg]:align-[-0.25em]",
  ),
  shoulder: 'm-0',
  heading: 'm-0 [font:inherit]',
};
