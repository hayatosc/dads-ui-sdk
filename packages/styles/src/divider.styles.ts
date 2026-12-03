import { cn } from '@dads-ui/styles/dads-cn';
import { defineVariants } from './presets.styles';

export const colors = {
  'solid-gray-420': 'border-t-dads-gray-420',
  'solid-gray-536': 'border-t-dads-gray-536',
  black: 'border-t-dads-black',
};

export const widths = { 1: 'border-t', 2: 'border-t-2', 3: 'border-t-3', 4: 'border-t-4' };

export const lines = { solid: 'border-solid', dashed: 'border-dashed' };

export const parts = {
  root: 'm-0 border-0 dads-component-defaults opacity-100',
};

export const dividerDefaults = {
  decorative: false,
  color: 'solid-gray-420',
  lineStyle: 'solid',
  width: 1,
} as const;

const colorClasses = defineVariants(colors, dividerDefaults.color);
const lineClasses = defineVariants(lines, dividerDefaults.lineStyle);
const widthClasses = defineVariants(widths, dividerDefaults.width);

export function dividerClasses(
  color: keyof typeof colors,
  lineStyle: keyof typeof lines,
  width: keyof typeof widths,
  className?: string,
) {
  return cn(
    parts.root,
    colorClasses(color),
    lineClasses(lineStyle),
    widthClasses(width),
    className,
  );
}
