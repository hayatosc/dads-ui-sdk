import { cn } from 'cn';
import type { ComponentProps, ReactNode } from 'react';
import './dads-theme.css';

const styles = {
  root: [
    'dads-description-list',
    'mt-4 mb-4 grid gap-y-2 gap-x-0 wrap-anywhere',
    '[&_dt]:font-bold',
    '[&[data-marker=bullet]_dt]:ml-8 [&[data-marker=bullet]_dt]:list-item [&[data-marker=bullet]_dt]:list-disc',
    '[&[data-marker=custom]_dt>span:first-child]:inline-block [&[data-marker=custom]_dt>span:first-child]:min-w-8',
    '[&_dd]:ml-8',
  ].join(' '),
};

export type DescriptionListProps = ComponentProps<'dl'> & { marker?: 'bullet' | 'custom' };

export function DescriptionList({ marker, className = '', ...props }: DescriptionListProps) {
  return <dl className={cn(styles.root, className)} data-marker={marker} {...props} />;
}

export type DescriptionListItemProps = ComponentProps<'div'> & { term: ReactNode; marker?: ReactNode };

export function DescriptionListItem({ term, marker, children, ...props }: DescriptionListItemProps) {
  return (
    <div {...props}>
      <dt>{marker != null && <span>{marker}</span>}{term}</dt>
      <dd>{children}</dd>
    </div>
  );
}
