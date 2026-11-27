import { cn } from 'cn';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import './dads-theme.css';

const base =
  'dads-chip-label inline-grid grid-cols-[auto_auto] items-baseline content-center shrink-0 box-border min-h-8 rounded-lg py-0.75 px-1.75 font-normal text-base leading-none font-dads tracking-[0.02em] wrap-anywhere';
const colors = {
  gray: {
    text: 'text-dads-gray-800',
    border: 'border-dads-gray-700',
    light: 'bg-dads-gray-50 text-dads-gray-800',
    solid: 'bg-dads-gray-700',
    icon: 'text-dads-gray-700',
  },
  blue: {
    text: 'text-dads-blue-700',
    border: 'border-dads-blue-700',
    light: 'bg-dads-blue-50 text-dads-blue-800',
    solid: 'bg-dads-blue-700',
    icon: 'text-dads-blue-700',
  },
  'light-blue': {
    text: 'text-dads-light-blue-800',
    border: 'border-dads-light-blue-800',
    light: 'bg-dads-light-blue-50 text-dads-light-blue-900',
    solid: 'bg-dads-light-blue-800',
    icon: 'text-dads-light-blue-800',
  },
  cyan: {
    text: 'text-dads-cyan-900',
    border: 'border-dads-cyan-900',
    light: 'bg-dads-cyan-50 text-dads-cyan-1000',
    solid: 'bg-dads-cyan-900',
    icon: 'text-dads-cyan-900',
  },
  green: {
    text: 'text-dads-green-800',
    border: 'border-dads-green-800',
    light: 'bg-dads-green-50 text-dads-green-900',
    solid: 'bg-dads-green-800',
    icon: 'text-dads-green-800',
  },
  lime: {
    text: 'text-dads-lime-900',
    border: 'border-dads-lime-900',
    light: 'bg-dads-lime-50 text-dads-lime-1000',
    solid: 'bg-dads-lime-900',
    icon: 'text-dads-lime-900',
  },
  yellow: {
    text: 'text-dads-yellow-1000',
    border: 'border-dads-yellow-1000',
    light: 'bg-dads-yellow-50 text-dads-yellow-1100',
    solid: 'bg-dads-yellow-1000',
    icon: 'text-dads-yellow-1000',
  },
  orange: {
    text: 'text-dads-orange-900',
    border: 'border-dads-orange-900',
    light: 'bg-dads-orange-50 text-dads-orange-1000',
    solid: 'bg-dads-orange-900',
    icon: 'text-dads-orange-900',
  },
  red: {
    text: 'text-dads-red-900',
    border: 'border-dads-red-900',
    light: 'bg-dads-red-50 text-dads-red-1000',
    solid: 'bg-dads-red-900',
    icon: 'text-dads-red-900',
  },
  magenta: {
    text: 'text-dads-magenta-800',
    border: 'border-dads-magenta-800',
    light: 'bg-dads-magenta-50 text-dads-magenta-900',
    solid: 'bg-dads-magenta-800',
    icon: 'text-dads-magenta-800',
  },
  purple: {
    text: 'text-dads-purple-800',
    border: 'border-dads-purple-800',
    light: 'bg-dads-purple-50 text-dads-purple-800',
    solid: 'bg-dads-purple-800',
    icon: 'text-dads-purple-800',
  },
};

export type ChipLabelProps = Omit<ComponentPropsWithoutRef<'span'>, 'color' | 'children'> & {
  children: string;
  variant?: 'text' | 'outlined' | 'filled-1' | 'filled-2';
  color?: keyof typeof colors;
  icon?: ReactNode;
};

export function ChipLabel({
  children,
  variant = 'text',
  color = 'gray',
  icon,
  className,
  ...props
}: ChipLabelProps) {
  const palette = colors[color];
  const variants = {
    text: ['py-1 px-2', palette.text],
    outlined: ['border bg-dads-white', palette.border, palette.text],
    'filled-1': ['border', palette.border, palette.light],
    'filled-2': ['border border-transparent text-dads-white', palette.solid],
  };
  return (
    <span
      {...props}
      className={cn(base, variants[variant], className)}
      data-style={variant}
      data-color={color}
    >
      {icon && (
        <span
          aria-hidden="true"
          className={cn(
            'dads-chip-label__icon relative top-[calc((1.5rem-1cap)/2)] -mt-[calc((1.5rem-1cap)/2)] mr-1 mb-[calc((1.5rem-1cap)/2)] shrink-0 forced-colors:fill-[CanvasText] [&>svg]:block [&>svg]:size-6',
            variant === 'filled-1' && palette.icon,
          )}
        >
          {icon}
        </span>
      )}
      <span>{children}</span>
    </span>
  );
}
