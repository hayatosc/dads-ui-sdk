import { cn } from 'cn';
import type { ComponentProps } from 'react';
import './dads-theme.css';

const styles = {
  root: [
    'dads-hamburger-menu-button',
    'flex items-center gap-x-1 w-fit border-0 rounded-md bg-transparent pt-1',
    'pb-1.5 px-3 text-dads-gray-800 font-normal text-base leading-none',
    'font-dads tracking-[0.02em] touch-manipulation min-h-9',
    'hover:bg-dads-gray-50 hover:underline hover:underline-offset-3',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:bg-dads-yellow-300',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
  ].join(' '),
  icon: [
    'dads-hamburger-menu-button__icon',
    'mt-0.5 size-6 shrink-0 text-dads-black',
    'forced-colors:text-current',
  ].join(' '),
  hamburgerMenuIconButton: [
    'dads-hamburger-menu-icon-button',
    'w-fit border-0 rounded-sm bg-transparent p-0 text-dads-black',
    'touch-manipulation flex flex-col justify-center items-center min-w-11 min-h-11',
    'font-dads text-[0.6875rem] font-bold leading-[1.2]',
    'hover:[outline:1px_solid] hover:bg-dads-gray-50',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:bg-dads-yellow-300',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
  ].join(' '),
  hamburgerMenuIconButtonIcon: 'dads-hamburger-menu-icon-button__icon w-11 h-7',
};

export type HamburgerMenuButtonProps = Omit<ComponentProps<'button'>, 'children' | 'type'> & {
  expanded: boolean;
  label?: string;
  closeLabel?: string;
  compact?: boolean;
};

export function HamburgerMenuButton({ expanded, label = 'メニュー', closeLabel = '閉じる', compact = false, className = '', ...props }: HamburgerMenuButtonProps) {
  const text = expanded ? closeLabel : label;
  return (
    <button type="button" aria-expanded={expanded} className={cn(compact ? styles.hamburgerMenuIconButton : styles.root, className)} {...props}>
      {compact ? <svg aria-hidden="true" className={styles.hamburgerMenuIconButtonIcon} viewBox="0 0 44 28" fill="currentColor">
        <path d={expanded ? 'm13 26-2-2 9-9-9-9 2-2 9 9 9-9 2 2-9 9 9 9-2 2-9-9-9 9Z' : 'M39 23v2H5v-2h34Zm0-6H5v-2h34v2Zm0-8H5V7h34v2Z'} />
      </svg> : <svg aria-hidden="true" className={styles.icon} viewBox={expanded ? '0 0 120 120' : '0 0 24 24'} fill="currentColor">
        <path d={expanded ? 'M32 95L25 88L53 60L25 32L32 25L60 53L88 25L95 32L67 60L95 88L88 95L60 67L32 95Z' : 'M3 18V16H21V18H3ZM3 13V11H21V13H3ZM3 8V6H21V8H3Z'} />
      </svg>}
      <span>{text}</span>
    </button>
  );
}
