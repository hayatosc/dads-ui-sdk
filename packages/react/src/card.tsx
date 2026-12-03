import { cn } from '@dads-ui/styles/dads-cn';
import type { ComponentProps } from 'react';
import { styles } from '@dads-ui/styles/card';
import '@dads-ui/styles/theme.css';

export function Card({ className = '', ...props }: ComponentProps<'article'>) {
  return <article className={cn(styles.root, className)} {...props} />;
}

export function CardLink({ className = '', ...props }: ComponentProps<'a'> & { href: string }) {
  return <a className={cn(styles.link, className)} {...props} />;
}

export function CardImage({ className = '', ...props }: ComponentProps<'img'> & { alt: string }) {
  return <img className={cn(styles.image, className)} {...props} />;
}

export function CardTitle({
  level: Title = 'h2',
  className = '',
  ...props
}: ComponentProps<'h2'> & { level?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6' }) {
  return <Title className={cn(styles.title, className)} {...props} />;
}

export function CardContent({ className = '', ...props }: ComponentProps<'div'>) {
  return <div className={cn(styles.content, className)} {...props} />;
}

export function CardFooter({ className = '', ...props }: ComponentProps<'footer'>) {
  return <footer className={cn(styles.footer, className)} {...props} />;
}
