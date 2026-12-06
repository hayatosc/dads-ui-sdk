import { defineVariants } from './presets.styles';
import { cn } from '@dads-ui/styles/dads-cn';

export type ChipVariant = 'text' | 'outlined' | 'filled-1' | 'filled-2';
export function chipClasses(variant: ChipVariant, color: keyof typeof colors, className?: string) {
  const palette = colors[color];
  const appearance = defineVariants(
    {
      text: cn('px-2 py-1', palette.text),
      outlined: cn('border bg-white', palette.border, palette.text),
      'filled-1': cn('border', palette.border, palette.light),
      'filled-2': cn('border border-transparent text-white', palette.solid),
    },
    'text',
  );
  return {
    root: cn(base, appearance(variant), className),
    icon: cn(parts.icon, variant === 'filled-1' && palette.icon),
    label: parts.label,
  };
}

const base = cn(
  'dads-component-defaults',
  'box-border inline-flex min-h-8 shrink-0 items-center gap-x-1',
  'rounded-8',
  'px-2 py-1',
  'font-sans text-oln-16N-100',
  'wrap-anywhere',
);

export const colors = {
  gray: {
    text: 'text-solid-gray-800',
    border: 'border-solid-gray-700',
    light: 'bg-solid-gray-50 text-solid-gray-800',
    solid: 'bg-solid-gray-700',
    icon: 'text-solid-gray-700',
  },
  blue: {
    text: 'text-blue-700',
    border: 'border-blue-700',
    light: 'bg-blue-50 text-blue-800',
    solid: 'bg-blue-700',
    icon: 'text-blue-700',
  },
  'light-blue': {
    text: 'text-light-blue-800',
    border: 'border-light-blue-800',
    light: 'bg-light-blue-50 text-light-blue-900',
    solid: 'bg-light-blue-800',
    icon: 'text-light-blue-800',
  },
  cyan: {
    text: 'text-cyan-900',
    border: 'border-cyan-900',
    light: 'bg-cyan-50 text-cyan-1000',
    solid: 'bg-cyan-900',
    icon: 'text-cyan-900',
  },
  green: {
    text: 'text-green-800',
    border: 'border-green-800',
    light: 'bg-green-50 text-green-900',
    solid: 'bg-green-800',
    icon: 'text-green-800',
  },
  lime: {
    text: 'text-lime-900',
    border: 'border-lime-900',
    light: 'bg-lime-50 text-lime-1000',
    solid: 'bg-lime-900',
    icon: 'text-lime-900',
  },
  yellow: {
    text: 'text-yellow-1000',
    border: 'border-yellow-1000',
    light: 'bg-yellow-50 text-yellow-1100',
    solid: 'bg-yellow-1000',
    icon: 'text-yellow-1000',
  },
  orange: {
    text: 'text-orange-900',
    border: 'border-orange-900',
    light: 'bg-orange-50 text-orange-1000',
    solid: 'bg-orange-900',
    icon: 'text-orange-900',
  },
  red: {
    text: 'text-red-900',
    border: 'border-red-900',
    light: 'bg-red-50 text-red-1000',
    solid: 'bg-red-900',
    icon: 'text-red-900',
  },
  magenta: {
    text: 'text-magenta-800',
    border: 'border-magenta-800',
    light: 'bg-magenta-50 text-magenta-900',
    solid: 'bg-magenta-800',
    icon: 'text-magenta-800',
  },
  purple: {
    text: 'text-purple-800',
    border: 'border-purple-800',
    light: 'bg-purple-50 text-purple-800',
    solid: 'bg-purple-800',
    icon: 'text-purple-800',
  },
};

export const parts = {
  icon: cn('shrink-0', 'forced-colors:fill-[CanvasText]', '[&>svg]:block [&>svg]:size-6'),
  label: 'dads-text-box-trim',
};
