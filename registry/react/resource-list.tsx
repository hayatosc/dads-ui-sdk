'use client';

import { cn } from 'cn';
import { useId } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import './dads-theme.css';

const styles = {
  root: 'dads-resource-list flex items-center border bg-dads-white font-dads text-dads-gray-800 wrap-anywhere has-[:checked:enabled]:bg-dads-key-50',
  body: [
    'dads-resource-list__body',
    'relative z-0 flex grow min-w-0 items-center gap-4 -outline-offset-1 rounded-[inherit]',
    'p-4',
    '[&:any-link]:text-inherit [&:any-link]:no-underline',
    '[&:not(:last-child)]:[border-top-right-radius:0] [&:not(:last-child)]:[border-bottom-right-radius:0]',
    'hover:[&:any-link]:[outline:0.125rem_solid_var(--color-neutral-black)] hover:[&:any-link]:bg-dads-gray-50',
    'hover:[.dads-resource-list[data-interaction=whole]_&:has(:enabled):not(:focus-visible)]:[outline:0.125rem_solid_var(--color-neutral-black)]',
    'hover:[.dads-resource-list[data-interaction=whole]_&:has(:enabled):not(:focus-visible)]:bg-dads-gray-50',
    '[&:any-link:focus-visible]:[outline:0.25rem_solid_var(--color-neutral-black)]',
    '[&:any-link:focus-visible]:outline-offset-2',
    '[&:any-link:focus-visible]:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    '[&>*]:shrink-0',
  ].join(' '),
  details: 'dads-resource-list__details flex flex-1 flex-wrap items-center min-w-0 gap-y-1 gap-x-4',
  contents: [
    'dads-resource-list__contents',
    'flex min-w-0 flex-[1_1_12rem] flex-col gap-1 font-normal text-base leading-[1.3] tracking-normal',
    '[&>*]:max-w-full',
  ].join(' '),
  label: 'dads-resource-list__label [order:-1] [&>*]:m-0',
  title: [
    'dads-resource-list__title',
    'm-0 text-dads-gray-900 font-bold text-xl leading-normal tracking-[0.02em]',
    '[.dads-resource-list[data-interaction=whole]:has(:disabled)_&]:text-inherit',
    String.raw`[.dads-resource-list\_\_body:any-link_&]:text-dads-blue-1000`,
    String.raw`[.dads-resource-list\_\_body:any-link_&]:underline`,
    String.raw`[.dads-resource-list\_\_body:any-link_&]:decoration-1`,
    String.raw`[.dads-resource-list\_\_body:any-link_&]:underline-offset-3`,
    '[&_a]:text-dads-blue-1000 [&_a]:underline [&_a]:decoration-1',
    '[&_a]:underline-offset-3 [&_a]:isolate [&_a]:-mt-2 [&_a]:-mb-2 [&_a]:block [&_a]:pt-2',
    '[&_a]:pb-2',
    '[&_label]:isolate [&_label]:-mt-2 [&_label]:-mb-2 [&_label]:block [&_label]:pt-2 [&_label]:pb-2',
    '[.dads-resource-list[data-interaction=whole]_&_label::before]:absolute',
    '[.dads-resource-list[data-interaction=whole]_&_label::before]:inset-0',
    '[.dads-resource-list[data-interaction=whole]_&_label::before]:z-1',
    '[.dads-resource-list[data-interaction=whole]_&_label::before]:rounded-[inherit]',
    `[.dads-resource-list[data-interaction=whole]_&_label::before]:content-['']`,
    String.raw`[@media(hover:hover)]:[.dads-resource-list\_\_body:any-link:hover_&]:text-dads-blue-900`,
    String.raw`[@media(hover:hover)]:[.dads-resource-list\_\_body:any-link:hover_&]:decoration-3`,
    '[@media(hover:hover)]:[&_a:hover]:text-dads-blue-900 [@media(hover:hover)]:[&_a:hover]:decoration-3',
    String.raw`[.dads-resource-list\_\_body:any-link:active_&]:text-dads-orange-800`,
    String.raw`[.dads-resource-list\_\_body:any-link:active_&]:decoration-1`,
    '[&_a:active]:text-dads-orange-800 [&_a:active]:decoration-1',
    '[&_a:focus-visible]:mt-0 [&_a:focus-visible]:mb-0',
    '[&_a:focus-visible]:[outline:0.25rem_solid_var(--color-neutral-black)]',
    '[&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:rounded-[calc(var(--dads-radius-md)_*_0.5)]',
    '[&_a:focus-visible]:bg-dads-yellow-300 [&_a:focus-visible]:pt-0 [&_a:focus-visible]:pb-0',
    '[&_a:focus-visible]:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
  ].join(' '),
  support: [
    'dads-resource-list__support',
    '[.dads-resource-list:has(:disabled)_&]:text-dads-gray-600',
    '[&>*]:m-0',
  ].join(' '),
  sub: [
    'dads-resource-list__sub',
    '[.dads-resource-list:has(:disabled)_&]:text-dads-gray-600',
    'max-w-full font-normal text-base leading-[1.3] tracking-normal',
    '[&>*]:m-0',
  ].join(' '),
  action: [
    'dads-resource-list__action',
    'shrink-0 self-stretch [border-top-right-radius:inherit] [border-bottom-right-radius:inherit]',
  ].join(' '),
  actionButton: [
    'dads-resource-list__action-button',
    'w-11 h-full flex justify-center items-center border-0 rounded-[inherit] bg-transparent p-0',
    'text-inherit',
    'enabled:hover:[outline:0.125rem_solid_var(--color-neutral-black)] enabled:hover:-outline-offset-1 enabled:hover:bg-dads-gray-50',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:-outline-offset-3',
    'focus-visible:bg-dads-yellow-300 focus-visible:shadow-none',
  ].join(' '),
  items: 'dads-resource-list__items grid gap-y-4 m-0 p-0 list-none',
  control: [
    'dads-resource-list__control',
    'm-0 size-6 [accent-color:var(--color-key-900)]',
    'focus-visible:[outline:4px_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:[box-shadow:0_0_0_2px_var(--color-primitive-yellow-300)]',
  ].join(' '),
};

export function ResourceList({ children, className = '', ...props }: ComponentPropsWithoutRef<'ul'>) {
  return <ul role="list" {...props} className={cn(styles.items, className)}>{children}</ul>;
}

type Selection = Pick<ComponentPropsWithoutRef<'input'>, 'id' | 'name' | 'value' | 'checked' | 'defaultChecked' | 'onChange' | 'disabled' | 'required'> & ({ type: 'checkbox' } | { type: 'radio'; name: string });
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
} & ({ href: string; selection?: never; interaction?: 'inline' | 'whole' } |
  { href?: never; selection: Selection; interaction?: 'inline' | 'whole' } |
  { href?: never; selection?: never; interaction?: never });

/** Whole-row links and selections must have noninteractive contents. An action is always a sibling. */
export function ResourceListItem({ title, headingAs: Heading = 'h2', href, selection, interaction = 'inline', variant = 'list', label, children, subLabel, icon, action, className = '' }: ResourceListItemProps) {
  const id = useId();
  const controlId = selection?.id ?? id;
  const supportId = children ? `${id}-support` : undefined;
  const wholeLink = href && interaction === 'whole';
  const content = <>
    {selection && <label className={cn(`dads-${selection.type}`, 'flex self-stretch items-center -my-4 -ml-4 py-4 pl-4')}>
      <input {...selection} className={styles.control} id={controlId} aria-describedby={supportId} />
    </label>}
    {icon && <span aria-hidden="true">{icon}</span>}
    <div className={styles.details}>
      <div className={styles.contents}>
        {selection ? <p className={styles.title}><label htmlFor={controlId}>{title}</label></p> :
          <Heading className={styles.title}>{href && !wholeLink ? <a href={href}>{title}</a> : title}</Heading>}
        {label && <div className={styles.label}>{label}</div>}
        {children && <div className={styles.support} id={supportId}>{children}</div>}
      </div>
      {subLabel && <div className={styles.sub}>{subLabel}</div>}
    </div>
  </>;
  return <li className={cn(styles.root, variant === 'list' ? 'border-transparent border-b-dads-gray-420 has-[:checked:enabled]:border-b-dads-gray-500 has-[:disabled]:border-b-dads-gray-300' : 'rounded-2xl border-dads-gray-420 has-[:checked:enabled]:border-dads-gray-500 has-[:disabled]:border-dads-gray-300', interaction === 'whole' && 'has-[:disabled]:bg-dads-gray-50 has-[:disabled]:text-dads-gray-420', className)} data-style={variant} data-interaction={interaction}>
    {wholeLink ? <a href={href} className={styles.body}>{content}</a> : <div className={styles.body}>{content}</div>}
    {action && <div className={styles.action}><button type="button" onClick={action.onClick} aria-label={action.label} className={styles.actionButton}>{action.icon}</button></div>}
  </li>;
}
