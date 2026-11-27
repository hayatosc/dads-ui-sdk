'use client';

import { cn } from 'cn';
import { useId, useRef, useState, useSyncExternalStore } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import './dads-theme.css';

const styles = {
  root: [
    'dads-header-container',
    `grid grid-cols-[minmax(0,1fr)_auto_auto] [grid-template-areas:'brand_persistent_trigger'_'panel_panel_panel']`,
    'items-center gap-x-2 min-h-18 px-4 [border-bottom:1px_solid_var(--color-neutral-solid-gray-420)]',
    'bg-dads-white text-dads-gray-900 font-dads',
    'md:grid-cols-[auto_minmax(0,1fr)_auto]',
    `md:[grid-template-areas:'brand_persistent_utility'_'navigation_navigation_navigation'] md:gap-x-4`,
    `md:[&[data-layout='slim']]:grid-cols-[auto_auto_minmax(0,1fr)_auto]`,
    `md:[&[data-layout='slim']]:[grid-template-areas:'brand_persistent_navigation_utility']`,
  ].join(' '),
  brand: 'dads-header-container__brand [grid-area:brand] flex items-center min-h-18 wrap-anywhere',
  persistent: 'dads-header-container__persistent [grid-area:persistent] md:justify-self-end',
  utilities: 'dads-header-container__utilities [grid-area:utility]',
  navigation: 'dads-header-container__navigation [grid-area:navigation] min-w-0',
  trigger: [
    'dads-header-container__trigger',
    '[grid-area:trigger] inline-flex items-center gap-1 min-h-11 border-0',
    'rounded-md bg-transparent text-dads-gray-800 py-1 px-3',
    '[font-family:inherit] [font-size:inherit] [font-weight:inherit] leading-[inherit] [font-style:inherit]',
    'cursor-pointer',
    'hover:bg-dads-gray-50',
    'focus-visible:bg-dads-yellow-300',
  ].join(' '),
  panel: [
    'dads-header-container__panel',
    'hidden [grid-area:panel]',
    `[&[data-open='true']]:flex [&[data-open='true']]:flex-col [&[data-open='true']]:gap-3`,
    `[&[data-open='true']]:py-4 [&[data-open='true']]:[border-top:1px_solid_var(--color-neutral-solid-gray-200)]`,
    'md:contents',
    `md:[&[data-open='true']]:contents`,
  ].join(' '),
};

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

function isWideLayout() { return window.matchMedia(wideQuery).matches; }

export function HeaderContainer({
  brand, utilities, persistentItems, children, mobileNavigation,
  layout = 'full', menuLabel = 'メニュー', closeLabel = '閉じる', className = '', ...props
}: HeaderContainerProps) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const wide = useSyncExternalStore(subscribeToLayout, isWideLayout, () => true);
  if (wide && open) setOpen(false);

  const mobile = !wide && mobileNavigation != null;
  const navigation = mobile ? mobileNavigation : children;
  const hasPanel = Boolean(utilities || navigation);
  const utilitySlot = utilities && <div className={styles.utilities}>{utilities}</div>;
  return (
    <header {...props} className={cn(styles.root, className)} data-layout={layout}
      onKeyDown={(event) => {
        props.onKeyDown?.(event);
        if (!event.defaultPrevented && open && event.key === 'Escape') {
          if (event.target instanceof Element && event.target.closest(':modal') !== event.currentTarget.closest(':modal')) return;
          event.preventDefault();
          setOpen(false);
          trigger.current?.focus();
        }
      }}>
      <div className={styles.brand}>{brand}</div>
      {persistentItems && <div className={styles.persistent}>{persistentItems}</div>}
      {!wide && hasPanel && <button ref={trigger} type="button" className={styles.trigger}
        aria-controls={panelId} aria-expanded={open} onClick={() => setOpen(!open)}>
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d={open ? 'm5 6.4 1.4-1.4L12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6Z' : 'M3 18v-2h18v2H3Zm0-5v-2h18v2H3Zm0-5V6h18v2H3Z'} />
        </svg>
        {open ? closeLabel : menuLabel}
      </button>}
      {hasPanel && <div key={wide ? 'wide' : 'compact'} id={panelId} className={styles.panel} data-open={open}
        onClick={(event) => {
          if (open && !event.defaultPrevented && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
              && event.target instanceof Element && event.target.closest('a[href]')) setOpen(false);
        }}>
        {layout === 'full' && utilitySlot}
        {navigation && <div className={mobile ? 'dads-header-container__mobile' : styles.navigation}>{navigation}</div>}
        {layout === 'slim' && utilitySlot}
      </div>}
    </header>
  );
}
