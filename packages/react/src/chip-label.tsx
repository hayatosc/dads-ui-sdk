import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { chipClasses, type colors, type ChipVariant } from '@dads-ui/styles/chip-label';
import '@dads-ui/styles/theme.css';

export type ChipLabelProps = Omit<ComponentPropsWithoutRef<'span'>, 'color' | 'children'> & {
  children: string;
  variant?: ChipVariant;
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
  const classes = chipClasses(variant, color, className);
  return (
    <span
      {...props}
      className={classes.root}
      data-style={variant}
      data-color={color}
    >
      {icon && (
        <span
          aria-hidden="true"
          className={classes.icon}
        >
          {icon}
        </span>
      )}
      <span>{children}</span>
    </span>
  );
}
