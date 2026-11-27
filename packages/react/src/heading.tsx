import type { ComponentProps, ReactNode } from 'react';
import { headingClasses, type sizes, type rules } from '@dads-ui/styles/heading';
import '@dads-ui/styles/theme.css';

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
  const classes = headingClasses(size, !!chip, shoulder != null, rule, className);
  const decoration = {
    className: classes.root,
    'data-size': size,
    'data-chip': chip ? '' : undefined,
    'data-rule': rule,
  };
  const title = (
    <>
      {icon != null && (
        <span
          className={classes.icon}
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
      <p className={classes.shoulder}>{shoulder}</p>
      <Title className={classes.heading} {...props}>
        {title}
      </Title>
    </hgroup>
  );
}
