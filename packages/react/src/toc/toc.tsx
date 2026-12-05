'use client';

import { cn } from '@dads-ui/styles/dads-cn';
import { useId } from 'react';
import type { ComponentProps } from 'react';
import { List } from '../list';
import { styles } from '@dads-ui/styles/toc';
import '@dads-ui/styles/theme.css';

export type TocItem = { targetId: string; label: string; items?: readonly TocItem[] };
export type TocProps = Omit<ComponentProps<'nav'>, 'children'> & {
  items: readonly TocItem[];
  heading?: string;
  level?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  border?: 'solid' | 'dotted';
};

function TocList({ items }: { items: readonly TocItem[] }) {
  return (
    <List spacing={8} role="list">
      {items.map(({ targetId, label, items: nested }) => (
        <li key={targetId}>
          <a className={styles.link} href={`#${encodeURIComponent(targetId)}`}>
            {label}
          </a>
          {nested && nested.length > 0 && <TocList items={nested} />}
        </li>
      ))}
    </List>
  );
}

export function Toc({
  items,
  heading = 'このページの目次',
  level: Title = 'h2',
  border,
  className = '',
  ...props
}: TocProps) {
  const headingId = useId();
  return (
    <nav
      className={cn(styles.root, className)}
      data-border={border}
      aria-labelledby={headingId}
      {...props}
    >
      <Title className={styles.heading} id={headingId}>
        {heading}
      </Title>
      <TocList items={items} />
    </nav>
  );
}
