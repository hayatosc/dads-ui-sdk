'use client';

import { cn } from 'cn';
import { isComposing, isRTL } from '@ui-sdk/core';
import { createTabsController, Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import { useId, useState } from 'react';
import { flushSync } from 'react-dom';
import type { ComponentProps, KeyboardEvent, ReactNode } from 'react';
import './dads-theme.css';

const styles = {
  root: [
    'dads-tab',
    'relative z-0 flex flex-col text-dads-gray-800 font-normal text-base leading-[1.7]',
    'font-dads tracking-[0.02em] wrap-anywhere',
    'data-[position=left]:flex-row',
    'data-[position=right]:flex-row-reverse',
  ].join(' '),
  list: [
    'dads-tab__list',
    'relative z-0 -m-1.5 overflow-hidden flex flex-wrap pt-[calc((6_+_1)_/_16_*_1rem)] pr-1.5',
    'pb-1.5 pl-[calc((6_+_1)_/_16_*_1rem)] list-none',
    '[&>li]:m-0 [&>li]:contents',
    'after:relative after:grow after:border-[0] after:border-solid',
    `after:border-dads-gray-420 after:content-['']`,
    '[.dads-tab:is(:not([data-position]),[data-position=top])_&::after]:-ml-px',
    '[.dads-tab:is(:not([data-position]),[data-position=top])_&::after]:w-px',
    '[.dads-tab:is(:not([data-position]),[data-position=top])_&::after]:[border-bottom-width:1px]',
    '[.dads-tab[data-position=bottom]_&]:flex-wrap-reverse',
    '[.dads-tab[data-position=bottom]_&::after]:-mt-px [.dads-tab[data-position=bottom]_&::after]:-ml-px',
    '[.dads-tab[data-position=bottom]_&::after]:w-px',
    '[.dads-tab[data-position=bottom]_&::after]:[border-top-width:1px]',
    '[.dads-tab[data-position=left]_&]:flex-col [.dads-tab[data-position=left]_&]:shrink-0',
    '[.dads-tab[data-position=left]_&::after]:-mt-px [.dads-tab[data-position=left]_&::after]:h-px',
    '[.dads-tab[data-position=left]_&::after]:[border-right-width:1px]',
    '[.dads-tab[data-position=right]_&]:flex-col [.dads-tab[data-position=right]_&]:shrink-0',
    '[.dads-tab[data-position=right]_&::after]:-mt-px [.dads-tab[data-position=right]_&::after]:-ml-px',
    '[.dads-tab[data-position=right]_&::after]:h-px',
    '[.dads-tab[data-position=right]_&::after]:[border-left-width:1px]',
  ].join(' '),
  tab: [
    'dads-tab__tab',
    'isolate appearance-none -mt-px mb-0 -ml-px mr-0 flex border border-solid',
    'border-dads-gray-420 bg-dads-white p-0 text-inherit',
    '[font-family:inherit] [font-size:inherit] [font-weight:inherit] leading-[inherit] [font-style:inherit]',
    'tracking-[inherit] text-left no-underline',
    '[&[role=tab]]:cursor-default',
    'focus-visible:overflow-hidden focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)]',
    'focus-visible:outline-offset-2 focus-visible:rounded-sm',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)] focus-visible:z-1',
    '[&>span]:relative [&>span]:flex [&>span]:grow [&>span]:items-center [&>span]:border-[0] [&>span]:border-solid',
    '[&>span]:border-dads-gray-50 [&>span]:p-4 [&>span]:font-normal [&>span]:text-base',
    '[&>span]:leading-[1.2] [&>span]:tracking-normal',
    `[&>span::before]:content-[''] [&>span::before]:absolute`,
    '[&:is([aria-selected=true],[aria-current])>span]:font-bold',
    '[&:is([aria-selected=true],[aria-current]):not(_:focus-visible_)::before]:absolute',
    '[&:is([aria-selected=true],[aria-current]):not(_:focus-visible_)::before]:border-[0]',
    '[&:is([aria-selected=true],[aria-current]):not(_:focus-visible_)::before]:border-solid',
    '[&:is([aria-selected=true],[aria-current]):not(_:focus-visible_)::before]:border-dads-white',
    `[&:is([aria-selected=true],[aria-current]):not(_:focus-visible_)::before]:content-['']`,
    '[&:is([aria-selected=true],[aria-current])>span::before]:bg-dads-key-900',
    '[.dads-tab:is(:not([data-position]),[data-position=top])_&::before]:bottom-1.5',
    '[.dads-tab:is(:not([data-position]),[data-position=top])_&::before]:w-full',
    '[.dads-tab:is(:not([data-position]),[data-position=top])_&::before]:[border-bottom-width:1px]',
    '[.dads-tab:is(:not([data-position]),[data-position=top])_&>span]:[border-top-width:5px]',
    '[.dads-tab:is(:not([data-position]),[data-position=top])_&>span::before]:-top-1.5',
    '[.dads-tab:is(:not([data-position]),[data-position=top])_&>span::before]:right-0',
    '[.dads-tab:is(:not([data-position]),[data-position=top])_&>span::before]:left-0',
    '[.dads-tab:is(:not([data-position]),[data-position=top])_&>span::before]:h-1.5',
    '[.dads-tab[data-position=bottom]_&::before]:top-1.5 [.dads-tab[data-position=bottom]_&::before]:w-full',
    '[.dads-tab[data-position=bottom]_&::before]:[border-bottom-width:1px]',
    '[.dads-tab[data-position=bottom]_&>span]:[border-bottom-width:5px]',
    '[.dads-tab[data-position=bottom]_&>span::before]:right-0',
    '[.dads-tab[data-position=bottom]_&>span::before]:-bottom-1.5',
    '[.dads-tab[data-position=bottom]_&>span::before]:left-0',
    '[.dads-tab[data-position=bottom]_&>span::before]:h-1.5',
    '[.dads-tab[data-position=left]_&::before]:right-1.5',
    '[.dads-tab[data-position=left]_&::before]:[border-right-width:1px]',
    '[.dads-tab[data-position=left]_&::before]:h-full',
    '[.dads-tab[data-position=left]_&>span]:[border-left-width:5px]',
    '[.dads-tab[data-position=left]_&>span::before]:top-0 [.dads-tab[data-position=left]_&>span::before]:bottom-0',
    '[.dads-tab[data-position=left]_&>span::before]:-left-1.5',
    '[.dads-tab[data-position=left]_&>span::before]:w-1.5',
    '[.dads-tab[data-position=right]_&::before]:left-1.5',
    '[.dads-tab[data-position=right]_&::before]:[border-left-width:1px]',
    '[.dads-tab[data-position=right]_&::before]:h-full',
    '[.dads-tab[data-position=right]_&>span]:[border-right-width:5px]',
    '[.dads-tab[data-position=right]_&>span::before]:top-0',
    '[.dads-tab[data-position=right]_&>span::before]:-right-1.5',
    '[.dads-tab[data-position=right]_&>span::before]:bottom-0',
    '[.dads-tab[data-position=right]_&>span::before]:w-1.5',
    '[@media(hover:hover)]:[&:not([aria-selected=true]):not([aria-current]):hover]:bg-dads-gray-50',
    '[@media(hover:hover)]:[&:not([aria-selected=true]):not([aria-current]):hover>span]:underline',
    '[@media(hover:hover)]:[&:not([aria-selected=true]):not([aria-current]):hover>span]:underline-offset-3',
    '[@media(hover:hover)]:[&:not([aria-selected=true]):not([aria-current]):hover>span]:decoration-1',
    '[@media(hover:hover)]:[&:not([aria-selected=true]):not([aria-current]):hover>span::before]:bg-dads-gray-420',
    'forced-colors:[&:is([aria-selected=true],[aria-current]):not(_:focus-visible_)::before]:border-[Canvas]',
    'forced-colors:[&>span]:border-[Canvas]',
    'forced-colors:[&:is([aria-selected=true],[aria-current])>span::before]:bg-[ButtonText]',
    'forced-colors:[&:is([aria-selected=true],[aria-current]):hover>span::before]:bg-[ButtonText]',
    'aria-disabled:text-dads-gray-600 aria-disabled:cursor-not-allowed',
  ].join(' '),
  panels: [
    'dads-tab__panels',
    'grow flex flex-col',
    '[.dads-tab[data-position=left]_&]:min-w-0',
    '[.dads-tab[data-position=right]_&]:min-w-0',
  ].join(' '),
  panel: [
    'dads-tab__panel',
    '[border:solid_var(--color-neutral-solid-gray-420)] bg-dads-white p-4',
    String.raw`[&:has(>.dads-tab\_\_panel-heading:focus-visible)]:z-1`,
    String.raw`[&:has(>.dads-tab\_\_panel-heading:focus-visible)]:[outline:0.25rem_solid_var(--color-neutral-black)]`,
    String.raw`[&:has(>.dads-tab\_\_panel-heading:focus-visible)]:outline-offset-2`,
    String.raw`[&:has(>.dads-tab\_\_panel-heading:focus-visible)]:rounded-sm`,
    String.raw`[&:has(>.dads-tab\_\_panel-heading:focus-visible)]:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]`,
    'focus-visible:z-1 focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)]',
    'focus-visible:outline-offset-2 focus-visible:rounded-sm',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    '[.dads-tab:is(:not([data-position]),[data-position=top])_&]:[border-width:0_1px_1px_1px]',
    '[.dads-tab[data-position=bottom]_&]:[border-width:1px_1px_0_1px]',
    '[.dads-tab[data-position=left]_&]:grow [.dads-tab[data-position=left]_&]:[border-width:1px_1px_1px_0]',
    '[.dads-tab[data-position=right]_&]:grow [.dads-tab[data-position=right]_&]:[border-width:1px_0_1px_1px]',
  ].join(' '),
  panelHeading: 'dads-tab__panel-heading absolute [clip-path:inset(50%)] size-px overflow-hidden whitespace-nowrap',
};

export type TabItem = {
  value: string;
  label: ReactNode;
  panel: ReactNode;
  disabled?: boolean;
};

type TabLayoutProps = {
  label: string;
  className?: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
};

type ApplicationTabProps = TabLayoutProps & Pick<ComponentProps<typeof Tabs>, 'value' | 'defaultValue' | 'onValueChange' | 'activation' | 'loop'> & {
  mode: 'application';
  items: readonly TabItem[];
};

type ServiceTabProps = TabLayoutProps & {
  mode?: 'service';
  headingLevel?: 1 | 2 | 3 | 4 | 5;
  items: readonly { value: string; label: string; panel: ReactNode }[];
};

type LinksTabProps = TabLayoutProps & {
  mode: 'links';
  currentValue: string;
  items: readonly { value: string; label: ReactNode; href: string }[];
};

export type TabProps = ServiceTabProps | ApplicationTabProps | LinksTabProps;

/** Service panels use ordinary Tab stops; application panels use arrow keys; page links navigate. */
export function Tab(props: TabProps) {
  if (props.mode === 'application') return <ApplicationTab {...props} />;
  if (props.mode === 'links') return <LinksTab {...props} />;
  return <ServiceTab {...props} />;
}

const headingTags = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const;

function ServiceTab({ items, label, position = 'top', headingLevel = 2, className = '' }: ServiceTabProps) {
  const id = useId();
  const [selectedValue, setSelectedValue] = useState(items[0]?.value);
  const activeValue = items.some(item => item.value === selectedValue) ? selectedValue : items[0]?.value;
  const Heading = `h${headingLevel}` as const;
  const PanelHeading = headingTags[headingLevel];
  const list = (
    <ul className={styles.list} aria-labelledby={`${id}-label`}>
      {items.map(({ value, label: tabLabel }, index) => (
        <li key={value}>
          <a className={styles.tab} href={`#${id}-panel-${index}`} aria-current={value === activeValue || undefined}
            onClick={event => {
              event.preventDefault();
              // Reveal before moving focus, including when the current link is activated again.
              flushSync(() => setSelectedValue(value));
              event.currentTarget.ownerDocument.getElementById(`${id}-heading-${index}`)?.focus();
            }}>
            <span>{tabLabel}</span>
          </a>
        </li>
      ))}
    </ul>
  );
  return <>
    <Heading id={`${id}-label`}>{label}</Heading>
    <div className={cn(styles.root, className)} data-mode="service" data-position={position}>
      {position !== 'bottom' && list}
      <div className={styles.panels}>
        {items.map(({ value, label: tabLabel, panel }, index) => (
          <div key={value} className={styles.panel} id={`${id}-panel-${index}`} hidden={value !== activeValue}>
            <PanelHeading className={styles.panelHeading} id={`${id}-heading-${index}`} tabIndex={-1}>{tabLabel}</PanelHeading>
            {panel}
          </div>
        ))}
      </div>
      {position === 'bottom' && list}
    </div>
  </>;
}

function LinksTab({ items, label, currentValue, position = 'top', className = '' }: LinksTabProps) {
  return (
    <div className={cn(styles.root, className)} data-mode="links" data-position={position}>
      <ul className={styles.list} aria-label={label}>
        {items.map(({ value, label: tabLabel, href }) => (
          <li key={value}>
            <a className={styles.tab} href={href} aria-current={value === currentValue ? 'page' : undefined}><span>{tabLabel}</span></a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ApplicationTab({ items, label, mode, position = 'top', className = '', loop = false, defaultValue = items.find((item) => !item.disabled)?.value ?? null, ...props }: ApplicationTabProps) {
  const [controller] = useState(() => createTabsController());
  const vertical = position === 'right' || position === 'left';

  // The SDK owns the primary axis. Use its selection API for the additional DADS keys.
  function moveOnAlternateAxis(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.target !== event.currentTarget || event.defaultPrevented || isComposing(event.nativeEvent) || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    let step: number;
    if (vertical && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
      step = (event.key === 'ArrowLeft') === isRTL(event.currentTarget) ? 1 : -1;
    } else if (!vertical && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      step = event.key === 'ArrowDown' ? 1 : -1;
    } else return;

    event.preventDefault();
    const next = loop ? (index + step + items.length) % items.length : index + step;
    const item = items[next];
    const button = event.currentTarget.parentElement?.children.item(next);
    if (!item || next === index || !(button instanceof HTMLButtonElement)) return;
    button.focus();
    if (props.activation !== 'manual') controller.select(item.value, { reason: 'list-navigation', event: event.nativeEvent });
  }

  const list = (
    <TabsList className={styles.list} aria-label={label}>
      {items.map(({ value, label: tabLabel, disabled = false }, index) => (
        <TabsTab key={value} className={styles.tab} value={value} disabled={disabled} onKeyDown={event => moveOnAlternateAxis(event, index)}>
          <span>{tabLabel}</span>
        </TabsTab>
      ))}
    </TabsList>
  );
  return (
    <Tabs {...props} loop={loop} data-mode={mode} controller={controller} className={cn(styles.root, className)} data-position={position} defaultValue={defaultValue} orientation={vertical ? 'vertical' : 'horizontal'}>
      {position !== 'bottom' && list}
      <div className={styles.panels}>
        {items.map(({ value, panel }) => <TabsPanel key={value} className={styles.panel} value={value} keepMounted>{panel}</TabsPanel>)}
      </div>
      {position === 'bottom' && list}
    </Tabs>
  );
}
