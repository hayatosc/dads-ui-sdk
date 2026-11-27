'use client';

import { cn } from 'cn';
import { useId } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { styles, parts, resourceClasses } from '@dads-ui/styles/resource-list';
import '@dads-ui/styles/theme.css';

export function ResourceList({
  children,
  className = '',
  ...props
}: ComponentPropsWithoutRef<'ul'>) {
  return (
    <ul role="list" {...props} className={cn(styles.items, className)}>
      {children}
    </ul>
  );
}

type Selection = Pick<
  ComponentPropsWithoutRef<'input'>,
  'id' | 'name' | 'value' | 'checked' | 'defaultChecked' | 'onChange' | 'disabled' | 'required'
> &
  ({ type: 'checkbox' } | { type: 'radio'; name: string });
export type ResourceListItemProps = {
  title: string;
  headingAs?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  variant?: 'list' | 'frame';
  label?: ReactNode;
  children?: ReactNode;
  subLabel?: ReactNode;
  icon?: ReactNode;
  action?: { label: string; icon: ReactNode; onClick: () => void };
  className?: string;
} & (
  | { href: string; selection?: never; interaction?: 'inline' | 'whole' }
  | { href?: never; selection: Selection; interaction?: 'inline' | 'whole' }
  | { href?: never; selection?: never; interaction?: never }
);

/** Whole-row links and selections must have noninteractive contents. An action is always a sibling. */
export function ResourceListItem({
  title,
  headingAs: Heading = 'h2',
  href,
  selection,
  interaction = 'inline',
  variant = 'list',
  label,
  children,
  subLabel,
  icon,
  action,
  className = '',
}: ResourceListItemProps) {
  const id = useId();
  const controlId = selection?.id ?? id;
  const supportId = children ? `${id}-support` : undefined;
  const wholeLink = href && interaction === 'whole';
  const content = (
    <>
      {selection && (
        <label className={cn(`dads-${selection.type}`, parts.label)}>
          <input
            {...selection}
            className={styles.control}
            id={controlId}
            aria-describedby={supportId}
          />
        </label>
      )}
      {icon && <span aria-hidden="true">{icon}</span>}
      <div className={styles.details}>
        <div className={styles.contents}>
          {selection ? (
            <p className={styles.title}>
              <label htmlFor={controlId}>{title}</label>
            </p>
          ) : (
            <Heading className={styles.title}>
              {href && !wholeLink ? <a href={href}>{title}</a> : title}
            </Heading>
          )}
          {label && <div className={styles.label}>{label}</div>}
          {children && (
            <div className={styles.support} id={supportId}>
              {children}
            </div>
          )}
        </div>
        {subLabel && <div className={styles.sub}>{subLabel}</div>}
      </div>
    </>
  );
  return (
    <li
      className={resourceClasses(variant, interaction === 'whole', className)}
      data-style={variant}
      data-interaction={interaction}
    >
      {wholeLink ? (
        <a href={href} className={styles.body}>
          {content}
        </a>
      ) : (
        <div className={styles.body}>{content}</div>
      )}
      {action && (
        <div className={styles.action}>
          <button
            type="button"
            onClick={action.onClick}
            aria-label={action.label}
            className={styles.actionButton}
          >
            {action.icon}
          </button>
        </div>
      )}
    </li>
  );
}
