import { cn } from 'cn';
import type { ComponentProps } from 'react';
import './dads-theme.css';

export function Blockquote({ className, ...props }: ComponentProps<'blockquote'>) {
  return <blockquote {...props} className={cn(
    'dads-blockquote mx-10 my-0 border-l-8 border-solid border-l-dads-gray-536 py-2 pr-4 pl-6',
    '[&>*:first-child]:mt-0 [&>*:last-child]:mb-0',
    className,
  )} />;
}
