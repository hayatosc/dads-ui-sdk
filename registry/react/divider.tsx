import { cn } from 'cn';
import type { ComponentPropsWithoutRef } from 'react';
import './dads-theme.css';

const colors = {
  'solid-gray-420': 'border-t-dads-gray-420',
  'solid-gray-536': 'border-t-dads-gray-536',
  black: 'border-t-dads-black',
};
const widths = { 1: 'border-t', 2: 'border-t-2', 3: 'border-t-3', 4: 'border-t-4' };
const lines = { solid: 'border-solid', dashed: 'border-dashed' };

export type DividerProps = Omit<ComponentPropsWithoutRef<'hr'>, 'children' | 'color'> & {
  decorative?: boolean;
  color?: keyof typeof colors;
  lineStyle?: keyof typeof lines;
  width?: keyof typeof widths;
};

export function Divider({ decorative = false, color = 'solid-gray-420', lineStyle = 'solid', width = 1, className, ...props }: DividerProps) {
  const Element = decorative ? 'div' : 'hr';
  return <Element {...props} className={cn('dads-divider m-0 border-0 opacity-100', colors[color], lines[lineStyle], widths[width], className)} data-color={color} data-style={lineStyle} data-width={width} />;
}
