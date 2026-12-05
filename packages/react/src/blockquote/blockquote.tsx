import { cn } from '@dads-ui/styles/dads-cn';
import type { ComponentProps } from 'react';
import { parts } from '@dads-ui/styles/blockquote';
import '@dads-ui/styles/theme.css';

export function Blockquote({ className, ...props }: ComponentProps<'blockquote'>) {
  return <blockquote {...props} className={cn(parts.root, parts.blockquote, className)} />;
}
