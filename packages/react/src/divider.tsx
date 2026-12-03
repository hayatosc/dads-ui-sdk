import type { ComponentPropsWithoutRef } from 'react';
import { dividerClasses, dividerDefaults } from '@dads-ui/styles/divider';
import type { colors, widths, lines } from '@dads-ui/styles/divider';
import '@dads-ui/styles/theme.css';

export type DividerProps = Omit<ComponentPropsWithoutRef<'hr'>, 'children' | 'color'> & {
  decorative?: boolean;
  color?: keyof typeof colors;
  lineStyle?: keyof typeof lines;
  width?: keyof typeof widths;
};

export function Divider({
  decorative = dividerDefaults.decorative,
  color = dividerDefaults.color,
  lineStyle = dividerDefaults.lineStyle,
  width = dividerDefaults.width,
  className,
  ...props
}: DividerProps) {
  const Element = decorative ? 'div' : 'hr';
  return (
    <Element
      {...props}
      className={dividerClasses(color, lineStyle, width, className)}
      data-color={color}
      data-style={lineStyle}
      data-width={width}
    />
  );
}
