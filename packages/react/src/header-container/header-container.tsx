'use client';

import { cn } from '@dads-ui/styles/dads-cn';
import { useId, useRef, useState, useSyncExternalStore } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { styles } from '@dads-ui/styles/header-container';
import '@dads-ui/styles/theme.css';

export interface HeaderContainerProps extends ComponentPropsWithoutRef<'header'> {
  brand: ReactNode;
  utilities?: ReactNode;
  /** Items that remain beside the brand even on narrow screens. */
  persistentItems?: ReactNode;
  layout?: 'full' | 'slim';
  /** Supply mobile navigation instead of moving the desktop navigation into the disclosure. */
  mobileNavigation?: ReactNode;
  menuLabel?: string;
  closeLabel?: string;
}

const wideQuery = '(min-width: 48rem)';

function subscribeToLayout(notify: () => void) {
  const media = window.matchMedia(wideQuery);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
}

function isWideLayout() {
  return window.matchMedia(wideQuery).matches;
}

export function HeaderContainer({
  brand,
  utilities,
  persistentItems,
  children,
  mobileNavigation,
  layout = 'full',
  menuLabel = 'メニュー',
  closeLabel = '閉じる',
  className = '',
  ...props
}: HeaderContainerProps) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const wide = useSyncExternalStore(subscribeToLayout, isWideLayout, () => true);
  if (wide && open) setOpen(false);

  // `cond && node` passes false, which React renders as nothing.
  const mobile = !wide && mobileNavigation != null && typeof mobileNavigation !== 'boolean';
  const navigation = mobile ? mobileNavigation : children;
  const hasPanel = Boolean(utilities || navigation);
  const utilitySlot = utilities && <div className={styles.utilities}>{utilities}</div>;
  return (
    <header
      {...props}
      className={cn(styles.root, className)}
      data-layout={layout}
      onKeyDown={(event) => {
        props.onKeyDown?.(event);
        if (!event.defaultPrevented && open && event.key === 'Escape') {
          if (
            event.target instanceof Element &&
            event.target.closest(':modal') !== event.currentTarget.closest(':modal')
          )
            return;
          event.preventDefault();
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <div className={styles.brand}>{brand}</div>
      {persistentItems && <div className={styles.persistent}>{persistentItems}</div>}
      {!wide && hasPanel && (
        <button
          ref={trigger}
          type="button"
          className={styles.trigger}
          aria-controls={panelId}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path
              d={
                open
                  ? 'm5 6.4 1.4-1.4L12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6Z'
                  : 'M3 18v-2h18v2H3Zm0-5v-2h18v2H3Zm0-5V6h18v2H3Z'
              }
            />
          </svg>
          {open ? closeLabel : menuLabel}
        </button>
      )}
      {hasPanel && (
        <div
          key={wide ? 'wide' : 'compact'}
          id={panelId}
          className={styles.panel}
          data-open={open}
          onClick={(event) => {
            if (
              open &&
              !event.defaultPrevented &&
              !event.metaKey &&
              !event.ctrlKey &&
              !event.shiftKey &&
              !event.altKey &&
              event.target instanceof Element &&
              event.target.closest('a[href]')
            )
              setOpen(false);
          }}
        >
          {layout === 'full' && utilitySlot}
          {navigation && (
            <div className={mobile ? styles.mobile : styles.navigation}>{navigation}</div>
          )}
          {layout === 'slim' && utilitySlot}
        </div>
      )}
    </header>
  );
}
