'use client';

import { cn } from '@dads-ui/styles/dads-cn';
import { useId, useSyncExternalStore } from 'react';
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

function currentTarget() {
  return location.hash ? document.querySelector(':target')?.id || undefined : undefined;
}

function initialTarget() {
  // Client-rendered headings may not have existed when the browser applied the fragment.
  const fragment = location.hash.slice(1);
  if (!fragment || document.getElementById(fragment)) return fragment || undefined;
  try {
    return decodeURIComponent(fragment);
  } catch {
    return undefined;
  }
}

function fragmentTarget() {
  return currentTarget() ?? initialTarget();
}

function subscribeToFragment(notify: () => void) {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
}

function TocList({
  items,
  currentTargetId,
}: {
  items: readonly TocItem[];
  currentTargetId: string | undefined;
}) {
  return (
    <List spacing={8} role="list">
      {items.map(({ targetId, label, items: nested }) => (
        <li key={targetId}>
          <a
            className={styles.link}
            href={`#${encodeURIComponent(targetId)}`}
            aria-current={targetId === currentTargetId ? 'location' : undefined}
          >
            {label}
          </a>
          {nested && nested.length > 0 && (
            <TocList items={nested} currentTargetId={currentTargetId} />
          )}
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
  // The server has no fragment, so hydration starts unmarked and then follows the URL.
  const currentTargetId = useSyncExternalStore(
    subscribeToFragment,
    fragmentTarget,
    () => undefined,
  );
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
      <TocList items={items} currentTargetId={currentTargetId} />
    </nav>
  );
}
