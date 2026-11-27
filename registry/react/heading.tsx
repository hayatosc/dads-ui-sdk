import { cn } from 'cn';
import type { ComponentProps, ReactNode } from 'react';
import './dads-theme.css';

const sizes = {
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
const rules = { 8: 'border-b-8 pb-8', 6: 'border-b-6 pb-6', 4: 'border-b-4 pb-4', 2: 'border-b-2 pb-2' };
const chipStyle =
  'relative pl-[0.833333em] before:absolute before:bottom-[calc(0.5lh-0.55em)] before:left-0 before:w-[calc(1em/3)] before:bg-dads-key-900 forced-colors:before:bg-[CanvasText]';

export type HeadingProps = ComponentProps<'h2'> & {
  level: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  size?: keyof typeof sizes;
  chip?: boolean;
  rule?: keyof typeof rules;
  shoulder?: ReactNode;
  icon?: ReactNode;
};

export function Heading({
  level: Title,
  size = 36,
  chip,
  rule,
  shoulder,
  icon,
  className,
  children,
  ...props
}: HeadingProps) {
  const variant = sizes[size];
  const decoration = {
    className: cn(
      'dads-heading font-dads font-bold text-dads-gray-800',
      variant.title,
      chip && chipStyle,
      chip && (shoulder == null ? 'before:top-[calc(0.5lh-0.45em)]' : variant.chipTop),
      rule && 'border-dads-key-900',
      rule && rules[rule],
      className,
    ),
    'data-size': size,
    'data-chip': chip ? '' : undefined,
    'data-rule': rule,
  };
  const title = (
    <>
      {icon != null && (
        <span
          className="dads-heading__icon mr-[0.15em] after:content-['_'] [&_svg]:inline-block [&_svg]:size-[1.25em] [&_svg]:align-[-0.25em]"
          aria-hidden="true"
        >
          {icon}
        </span>
      )}
      {children}
    </>
  );
  if (shoulder == null)
    return (
      <Title {...decoration} {...props}>
        {title}
      </Title>
    );
  return (
    <hgroup {...decoration}>
      <p className={cn('dads-heading__shoulder m-0 font-bold', variant.shoulder)}>{shoulder}</p>
      <Title className="dads-heading__heading m-0 [font:inherit]" {...props}>
        {title}
      </Title>
    </hgroup>
  );
}
