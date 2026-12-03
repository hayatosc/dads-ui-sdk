import { styleHook, trackedFont, defineVariants } from './presets.styles';
import { cn } from 'cn';

export type ChipVariant = 'text' | 'outlined' | 'filled-1' | 'filled-2';
export function chipClasses(variant: ChipVariant, color: keyof typeof colors, className?: string) {
  const palette = colors[color];
  const appearance = defineVariants(
    {
      text: cn('px-2 py-1', palette.text),
      outlined: cn('border bg-dads-white', palette.border, palette.text),
      'filled-1': cn('border', palette.border, palette.light),
      'filled-2': cn('border border-transparent text-dads-white', palette.solid),
    },
    'text',
  );
  return {
    root: cn(base, appearance(variant), className),
    icon: cn(parts.icon, variant === 'filled-1' && palette.icon),
  };
}

const base = cn(
  styleHook('dads-chip-label'),
  'box-border inline-grid min-h-8 shrink-0 grid-cols-[auto_auto] content-center items-baseline',
  'rounded-lg',
  'px-1.75 py-0.75',
  trackedFont,
  'text-base font-normal',
  'leading-none',
  'wrap-anywhere',
);

export const colors = {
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

export const parts = {
  icon: cn(
    styleHook('dads-chip-label__icon'),
    'relative top-[calc((1.5rem-1cap)/2)]',
    '-mt-[calc((1.5rem-1cap)/2)]',
    'me-1 mb-[calc((1.5rem-1cap)/2)] shrink-0',
    'forced-colors:fill-[CanvasText]',
    '[&>svg]:block [&>svg]:size-6',
  ),
};
