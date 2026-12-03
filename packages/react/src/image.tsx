import { cn } from '@dads-ui/styles/dads-cn';
import type { ComponentProps } from 'react';
import { styles } from '@dads-ui/styles/image';
import '@dads-ui/styles/theme.css';

export function Image({
  fullWidth,
  className = '',
  ...props
}: ComponentProps<'figure'> & { fullWidth?: boolean }) {
  return (
    <figure
      className={cn(styles.root, className)}
      data-full-width={fullWidth ? '' : undefined}
      {...props}
    />
  );
}

export function ImageArea({
  bordered = true,
  className = '',
  ...props
}: ComponentProps<'div'> & { bordered?: boolean }) {
  return (
    <div
      className={cn(styles.imageArea, className)}
      data-bordered={bordered ? '' : undefined}
      {...props}
    />
  );
}

export function ImageAreaLink({
  className = '',
  ...props
}: ComponentProps<'a'> & { href: string }) {
  return <a className={cn(styles.imageArea, className)} {...props} />;
}

export function ImageCaption({
  captionStyle = 'dashed',
  className = '',
  ...props
}: ComponentProps<'figcaption'> & { captionStyle?: 'solid' | 'dashed' | 'none' }) {
  return (
    <figcaption className={cn(styles.caption, className)} data-style={captionStyle} {...props} />
  );
}
