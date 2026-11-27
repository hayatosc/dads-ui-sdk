import { cn } from 'cn';
import type { ComponentPropsWithoutRef } from 'react';
import { colors, widths, lines, parts } from '@dads-ui/styles/divider';
import '@dads-ui/styles/theme.css';

export type DividerProps = Omit<ComponentPropsWithoutRef<'hr'>, 'children' | 'color'> & {
  decorative?: boolean;
  color?: keyof typeof colors;
  lineStyle?: keyof typeof lines;
  width?: keyof typeof widths;
};

export function Divider({
  decorative = false,
  color = 'solid-gray-420',
  lineStyle = 'solid',
  width = 1,
  className,
  ...props
}: DividerProps) {
  const Element = decorative ? 'div' : 'hr';
  return (
    <Element
      {...props}
      className={cn(parts.root, colors[color], lines[lineStyle], widths[width], className)}
      data-color={color}
      data-style={lineStyle}
      data-width={width}
    />
  );
}
