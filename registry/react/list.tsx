import { cn } from 'cn';
import type { ComponentProps } from 'react';
import './dads-theme.css';

const spacingClasses = {
  0: '[&>li]:py-0 [&>li>ul]:my-0',
  4: '[&>li]:py-1 [&>li>ul]:mt-1 [&>li>ul]:-mb-1',
  8: '[&>li]:py-2 [&>li>ul]:mt-2 [&>li>ul]:-mb-2',
  12: '[&>li]:py-3 [&>li>ul]:mt-3 [&>li>ul]:-mb-3',
};
const numbered = [
  'list-none pl-0 [&>li]:pl-8 [&>li>a:only-child]:-ml-8 [&>li>a:only-child]:pl-8',
  '[&>li>span:first-child]:inline-block [&>li>span:first-child]:-ml-8 [&>li>span:first-child]:min-w-8 [&>li>span:first-child]:whitespace-nowrap',
  '[&>li>a:only-child>span:first-child]:inline-block [&>li>a:only-child>span:first-child]:-ml-8 [&>li>a:only-child>span:first-child]:min-w-8 [&>li>a:only-child>span:first-child]:whitespace-nowrap [&>li>a:only-child>span:first-child]:[text-decoration:inherit]',
].join(' ');

export type ListProps = ComponentProps<'ul'> & { spacing?: keyof typeof spacingClasses; marker?: 'number' };

// For fixed, copyable numbers place a span first in each item (or its link).
export function List({ spacing = 4, marker, className, ...props }: ListProps) {
  return (
    <ul
      className={cn(
        'dads-list my-0 pl-8 [list-style-type:revert]',
        spacingClasses[spacing],
        marker && numbered,
        className,
      )}
      data-spacing={spacing}
      data-marker={marker}
      role={marker ? 'list' : undefined}
      {...props}
    />
  );
}
