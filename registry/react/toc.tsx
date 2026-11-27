'use client';

import { cn } from 'cn';
import { useId } from 'react';
import type { ComponentProps } from 'react';
import { List } from './list';
import './dads-theme.css';

const styles = {
  link: [
    'dads-toc__link',
    '[&:any-link]:text-inherit [&:any-link]:underline [&:any-link]:decoration-1',
    '[&:any-link]:underline-offset-3',
    'hover:decoration-3',
    'active:decoration-1',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:rounded-sm focus-visible:bg-dads-yellow-300',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
  ].join(' '),
  root: [
    'dads-toc',
    'w-fit text-dads-gray-800 font-normal text-base leading-[1.7]',
    'font-dads tracking-[0.02em]',
    'data-border:[border:1px_var(--color-neutral-solid-gray-420)] data-border:pt-3 data-border:pr-6',
    'data-border:pb-6 data-border:pl-5',
    'data-[border=dotted]:border-dotted',
    'data-[border=solid]:border-solid',
    '[&>.dads-list:has(.dads-list)]:pl-0 [&>.dads-list:has(.dads-list)]:list-none',
    '[&>.dads-list:has(.dads-list)]:font-bold',
    '[&>.dads-list_.dads-list]:list-disc',
    '[&>.dads-list>li>.dads-list]:mt-0 [&>.dads-list>li>.dads-list]:font-normal',
    '[&>.dads-list_.dads-list_.dads-list]:[list-style-type:circle]',
  ].join(' '),
  heading: [
    'dads-toc__heading',
    'mt-0 mb-2 [font-family:inherit] [font-size:inherit] [font-weight:inherit] leading-[inherit]',
    '[font-style:inherit] tracking-[inherit]',
  ].join(' '),
};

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
          <a className={styles.link} href={`#${encodeURIComponent(targetId)}`}>{label}</a>
          {nested && nested.length > 0 && <TocList items={nested} />}
        </li>
      ))}
    </List>
  );
}

export function Toc({ items, heading = 'このページの目次', level: Title = 'h2', border, className = '', ...props }: TocProps) {
  const headingId = useId();
  return (
    <nav className={cn(styles.root, className)} data-border={border} aria-labelledby={headingId} {...props}>
      <Title className={styles.heading} id={headingId}>{heading}</Title>
      <TocList items={items} />
    </nav>
  );
}
