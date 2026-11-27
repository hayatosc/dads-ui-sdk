'use client';

import { cn } from 'cn';
import { Popover, PopoverContent, PopoverTrigger } from '@ui-sdk/react/popover';
import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import './dads-theme.css';

const styles = {
  root: 'dads-language-selector w-fit',
  trigger: [
    'dads-language-selector__trigger',
    'flex items-center box-border text-dads-gray-900',
    'font-dads text-base font-normal leading-[1.2] cursor-pointer gap-1',
    'min-h-9 p-1 border-0 rounded-lg bg-transparent tracking-[.02em]',
    'focus-visible:bg-dads-yellow-300',
    'hover:bg-dads-gray-50 hover:underline hover:underline-offset-3',
  ].join(' '),
  item: [
    'dads-language-selector__item',
    'flex items-center box-border text-dads-gray-800',
    'font-dads text-base font-normal leading-[1.3] cursor-pointer gap-2',
    'min-h-11 no-underline tracking-normal py-2.5 px-4',
    '[&[aria-current]]:bg-dads-key-100 [&[aria-current]]:text-dads-key-1000',
    '[&[aria-current]]:font-bold',
    'hover:bg-dads-gray-50 hover:underline hover:underline-offset-3',
    'focus-visible:bg-dads-yellow-300 focus-visible:[outline:4px_solid_var(--color-neutral-black)]',
    'focus-visible:-outline-offset-4',
    'focus-visible:[box-shadow:inset_0_0_0_6px_var(--color-primitive-yellow-300)]',
    '[&[aria-current]]:focus-visible:bg-dads-key-100',
  ].join(' '),
  chevron: [
    'dads-language-selector__chevron',
    'flex-none mt-1',
    String.raw`[.dads-language-selector\_\_trigger[aria-expanded='true']_&]:[transform:rotate(180deg)]`,
  ].join(' '),
  menu: [
    'dads-language-selector__menu',
    'z-1 w-max max-w-(--available-width) max-h-[min(18.875rem,var(--available-height))] overflow-auto',
    'bg-dads-white border border-solid border-dads-gray-420',
    'rounded-[var(--dads-radius-md)_0_0_var(--dads-radius-md)] py-4 [box-shadow:var(--elevation-1)]',
  ].join(' '),
  list: 'dads-language-selector__list m-0 p-0 list-none',
  check: String.raw`dads-language-selector__check invisible flex-none [.dads-language-selector\_\_item[aria-current]_&]:visible`,
};

export interface LanguageSelectorProps {
  currentLocale: string;
  languages: readonly { locale: string; name: string; href: string }[];
  className?: string;
}

function navigateLinks(event: KeyboardEvent<HTMLDivElement>) {
  if (!(event.target instanceof HTMLAnchorElement) || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const links = Array.from(event.currentTarget.querySelectorAll('a'));
  const index = links.indexOf(event.target);
  if (index < 0) return;
  let next: number;
  switch (event.key) {
    case 'ArrowDown': next = (index + 1) % links.length; break;
    case 'ArrowUp': next = (index + links.length - 1) % links.length; break;
    case 'Home': next = 0; break;
    case 'End': next = links.length - 1; break;
    default: return;
  }
  event.preventDefault();
  links[next]?.focus();
}

export function LanguageSelector({ languages, currentLocale, className = '' }: LanguageSelectorProps) {
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  return <div className={cn(styles.root, className)}>
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className={styles.trigger} lang="en" aria-haspopup="false" onKeyDown={event => {
        if (!open || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        const links = list.current?.querySelectorAll<HTMLAnchorElement>('a[href]');
        const link = links?.[event.key === 'ArrowDown' ? 0 : links.length - 1];
        if (!link) return;
        event.preventDefault();
        link.focus();
      }}>
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"><path d="M12 21.5A9.5 9.5 0 0 1 2.5 12c0-5.2 4.3-9.5 9.5-9.5s9.6 4.3 9.5 9.5c0 5.2-4.3 9.5-9.5 9.5Zm0-1.5c1-1.3 1.7-2.8 2.1-4.3H10c.4 1.5 1 3 2.1 4.3Zm-2-.3c-.8-1.2-1.4-2.6-1.7-4H5c1 2 3 3.5 5.2 4Zm4 0c2.2-.5 4-2 5-4h-3.3c-.4 1.4-1 2.8-1.8 4Zm-9.7-5.5H8a13 13 0 0 1 0-4.4H4.3a8 8 0 0 0 0 4.4Zm5.2 0h5c.2-1.5.2-3 0-4.4h-5c-.2 1.5-.2 3 0 4.4Zm6.5 0h3.7a8 8 0 0 0 0-4.4H16c.2 1.5.2 3 0 4.4Zm-.3-5.9H19c-1-2-3-3.5-5.2-4 .8 1.2 1.4 2.6 1.8 4Zm-5.8 0H14A12 12 0 0 0 12 4a12 12 0 0 0-2.1 4.3Zm-5 0h3.4c.4-1.4 1-2.8 1.8-4-2.3.5-4.1 2-5.2 4Z" fill="currentColor" /></svg>
        Language
        <svg className={styles.chevron} aria-hidden="true" width="16" height="16" viewBox="0 0 24 24"><path d="m20.5 6.6-8 8-8-8L3.1 8l9.4 9.4L21.9 8l-1.4-1.4Z" fill="currentColor" /></svg>
      </PopoverTrigger>
      <PopoverContent initialFocus="none" role="group" onKeyDown={navigateLinks} aria-label="Language" lang="en" align="start" sideOffset={0} className={styles.menu}>
        <ul ref={list} className={styles.list}>
        {languages.map(({ locale, name, href }) => <li key={locale}><a className={styles.item} href={href} hrefLang={locale} lang={locale} aria-current={locale === currentLocale || undefined} onClick={() => setOpen(false)}>
          <svg aria-hidden="true" className={styles.check} width="24" height="24" viewBox="0 0 24 24"><path d="m9.5 18-5.7-5.7 1.5-1.4 4.2 4.3L18.7 6l1.4 1.4L9.5 18Z" fill="currentColor" /></svg>{name}
        </a></li>)}
        </ul>
      </PopoverContent>
    </Popover>
  </div>;
}
