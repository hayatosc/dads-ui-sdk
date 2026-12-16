'use client';

import { useId, useLayoutEffect, useRef, useState } from 'react';
import { Drawer } from '../drawer';
import type { DrawerProps } from '../drawer';
import { HamburgerMenuButton } from '../hamburger-menu-button';
import { MenuList, MenuListButton, MenuListDisclosure, MenuListLink } from '../menu-list';
import {
  findMobileMenuSection,
  type MobileMenuItem,
  type MobileMenuLink,
  type MobileMenuMode,
} from '@dads-ui/core/mobile-menu.model';
import { styles, parts } from '@dads-ui/styles/mobile-menu';
import '@dads-ui/styles/theme.css';

export type { MobileMenuLink, MobileMenuSection } from '@dads-ui/core/mobile-menu.model';
export type MobileMenuProps = {
  label?: string;
  items: readonly MobileMenuItem[];
  mode?: MobileMenuMode;
  placement?: DrawerProps['placement'];
  className?: string;
  backLabel?: string;
  closeLabel?: string;
};

function Navigation({
  items,
  mode,
  backLabel,
  label,
  close,
}: Pick<MobileMenuProps, 'items' | 'mode'> & {
  label: string;
  backLabel: string;
  close: () => void;
}) {
  const [sectionId, setSectionId] = useState<string | null>(null);
  const section = mode === 'drill-down' ? findMobileMenuSection(items, sectionId) : undefined;
  // The open section left the data or the mode changed: return to the root for good.
  if (sectionId !== null && !section) setSectionId(null);
  const navigation = useRef<HTMLElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const origin = useRef<HTMLButtonElement | null>(null);
  const activeSectionId = section?.id;
  useLayoutEffect(() => {
    if (activeSectionId !== undefined) {
      backButton.current?.focus();
      return;
    }
    const opener = origin.current;
    origin.current = null;
    if (!opener) return;
    if (opener.isConnected) {
      opener.focus();
      return;
    }
    const document = navigation.current?.ownerDocument;
    // The section went away with focus inside it; Close outside the navigation keeps its focus.
    if (document && (!document.activeElement || document.activeElement === document.body))
      navigation.current?.focus();
  }, [activeSectionId]);

  function link(item: MobileMenuLink) {
    return (
      <li key={item.id}>
        <MenuListLink
          variant="box"
          href={item.href}
          aria-current={item.current ? 'page' : undefined}
          onClick={(event) => {
            if (!event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey) close();
          }}
        >
          {item.label}
        </MenuListLink>
      </li>
    );
  }
  return (
    <nav ref={navigation} className={parts.root} aria-label={label} tabIndex={-1}>
      <MenuList hidden={Boolean(section)}>
        {items.map((item) => {
          if ('href' in item) return link(item);
          if (mode === 'inline')
            return (
              <MenuListDisclosure key={item.id} variant="box" label={item.label}>
                {item.links.map(link)}
              </MenuListDisclosure>
            );
          return (
            <li key={item.id}>
              <MenuListButton
                variant="box"
                onClick={(event) => {
                  origin.current = event.currentTarget;
                  setSectionId(item.id);
                }}
              >
                {item.label}
                <svg
                  aria-hidden="true"
                  className={parts.endIcon}
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="m8 3 9 9-9 9-1-1 8-8-8-8Z" />
                </svg>
              </MenuListButton>
            </li>
          );
        })}
      </MenuList>
      {section && (
        <>
          <MenuListButton variant="box" ref={backButton} onClick={() => setSectionId(null)}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="m16 3-9 9 9 9 1-1-8-8 8-8Z" />
            </svg>
            {backLabel}
          </MenuListButton>
          <h3 className={styles.section}>{section.label}</h3>
          <MenuList aria-label={section.label}>{section.links.map(link)}</MenuList>
        </>
      )}
    </nav>
  );
}

export function MobileMenu({
  label = 'メニュー',
  items,
  mode = 'drill-down',
  placement = 'right',
  className = '',
  backLabel = '戻る',
  closeLabel = '閉じる',
}: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={className}>
      <HamburgerMenuButton
        label={label}
        expanded={open}
        aria-haspopup="dialog"
        aria-controls={id}
        onClick={() => setOpen(true)}
      />
      <Drawer
        open={open}
        onOpenChange={setOpen}
        title={label}
        closeLabel={closeLabel}
        placement={placement}
        id={id}
      >
        {open && (
          <Navigation
            items={items}
            mode={mode}
            label={label}
            backLabel={backLabel}
            close={() => setOpen(false)}
          />
        )}
      </Drawer>
    </div>
  );
}
