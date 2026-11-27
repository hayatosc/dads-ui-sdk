'use client';

import { cn } from 'cn';
import { isComposing, isRTL } from '@ui-sdk/core';
import { createTabsController, Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import { useId, useState } from 'react';
import { flushSync } from 'react-dom';
import type { ComponentProps, KeyboardEvent, ReactNode } from 'react';
import { styles } from '@dads-ui/styles/tab';
import '@dads-ui/styles/theme.css';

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

type ApplicationTabProps = TabLayoutProps &
  Pick<
    ComponentProps<typeof Tabs>,
    'value' | 'defaultValue' | 'onValueChange' | 'activation' | 'loop'
  > & {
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

function ServiceTab({
  items,
  label,
  position = 'top',
  headingLevel = 2,
  className = '',
}: ServiceTabProps) {
  const id = useId();
  const [selectedValue, setSelectedValue] = useState(items[0]?.value);
  const activeValue = items.some((item) => item.value === selectedValue)
    ? selectedValue
    : items[0]?.value;
  const Heading = `h${headingLevel}` as const;
  const PanelHeading = headingTags[headingLevel];
  const list = (
    <ul className={styles.list} aria-labelledby={`${id}-label`}>
      {items.map(({ value, label: tabLabel }, index) => (
        <li key={value}>
          <a
            className={styles.tab}
            href={`#${id}-panel-${index}`}
            aria-current={value === activeValue || undefined}
            onClick={(event) => {
              event.preventDefault();
              // Reveal before moving focus, including when the current link is activated again.
              flushSync(() => setSelectedValue(value));
              event.currentTarget.ownerDocument.getElementById(`${id}-heading-${index}`)?.focus();
            }}
          >
            <span>{tabLabel}</span>
          </a>
        </li>
      ))}
    </ul>
  );
  return (
    <>
      <Heading id={`${id}-label`}>{label}</Heading>
      <div className={cn(styles.root, className)} data-mode="service" data-position={position}>
        {position !== 'bottom' && list}
        <div className={styles.panels}>
          {items.map(({ value, label: tabLabel, panel }, index) => (
            <div
              key={value}
              className={styles.panel}
              id={`${id}-panel-${index}`}
              hidden={value !== activeValue}
            >
              <PanelHeading
                className={styles.panelHeading}
                id={`${id}-heading-${index}`}
                tabIndex={-1}
              >
                {tabLabel}
              </PanelHeading>
              {panel}
            </div>
          ))}
        </div>
        {position === 'bottom' && list}
      </div>
    </>
  );
}

function LinksTab({ items, label, currentValue, position = 'top', className = '' }: LinksTabProps) {
  return (
    <div className={cn(styles.root, className)} data-mode="links" data-position={position}>
      <ul className={styles.list} aria-label={label}>
        {items.map(({ value, label: tabLabel, href }) => (
          <li key={value}>
            <a
              className={styles.tab}
              href={href}
              aria-current={value === currentValue ? 'page' : undefined}
            >
              <span>{tabLabel}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ApplicationTab({
  items,
  label,
  mode,
  position = 'top',
  className = '',
  loop = false,
  defaultValue = items.find((item) => !item.disabled)?.value ?? null,
  ...props
}: ApplicationTabProps) {
  const [controller] = useState(() => createTabsController());
  const vertical = position === 'right' || position === 'left';

  // The SDK owns the primary axis. Use its selection API for the additional DADS keys.
  function moveOnAlternateAxis(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (
      event.target !== event.currentTarget ||
      event.defaultPrevented ||
      isComposing(event.nativeEvent) ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return;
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
    if (props.activation !== 'manual')
      controller.select(item.value, { reason: 'list-navigation', event: event.nativeEvent });
  }

  const list = (
    <TabsList className={styles.list} aria-label={label}>
      {items.map(({ value, label: tabLabel, disabled = false }, index) => (
        <TabsTab
          key={value}
          className={styles.tab}
          value={value}
          disabled={disabled}
          onKeyDown={(event) => moveOnAlternateAxis(event, index)}
        >
          <span>{tabLabel}</span>
        </TabsTab>
      ))}
    </TabsList>
  );
  return (
    <Tabs
      {...props}
      loop={loop}
      data-mode={mode}
      controller={controller}
      className={cn(styles.root, className)}
      data-position={position}
      defaultValue={defaultValue}
      orientation={vertical ? 'vertical' : 'horizontal'}
    >
      {position !== 'bottom' && list}
      <div className={styles.panels}>
        {items.map(({ value, panel }) => (
          <TabsPanel key={value} className={styles.panel} value={value} keepMounted>
            {panel}
          </TabsPanel>
        ))}
      </div>
      {position === 'bottom' && list}
    </Tabs>
  );
}
