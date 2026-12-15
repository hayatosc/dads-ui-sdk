import { cn } from '@dads-ui/styles/dads-cn';
import type { ComponentProps, ReactNode } from 'react';
import { styles } from '@dads-ui/styles/description-list';
import '@dads-ui/styles/theme.css';

export type DescriptionListProps = ComponentProps<'dl'> & { marker?: 'bullet' | 'custom' };

export function DescriptionList({ marker, className = '', ...props }: DescriptionListProps) {
  return <dl className={cn(styles.root, className)} data-marker={marker} {...props} />;
}

export type DescriptionListItemProps = ComponentProps<'div'> & {
  term: ReactNode;
  marker?: ReactNode;
};

export function DescriptionListItem({
  term,
  marker,
  children,
  ...props
}: DescriptionListItemProps) {
  return (
    <div {...props}>
      <dt>
        {marker != null && typeof marker !== 'boolean' && <span>{marker}</span>}
        {term}
      </dt>
      <dd>{children}</dd>
    </div>
  );
}
