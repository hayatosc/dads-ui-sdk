'use client';

import { isAriaDisabled } from '@dads-ui/core/aria-disabled';
import { Children, type ComponentProps, type ReactNode } from 'react';
import { type Appearance, buttonClasses } from '@dads-ui/styles/button';
export { buttonClasses } from '@dads-ui/styles/button';
import '@dads-ui/styles/theme.css';

export type ButtonProps = ComponentProps<'button'> & Appearance;

// DADS keeps an aria-disabled control in the tab order, so cancel its activation instead.
function preventActivation(event: { preventDefault(): void; stopPropagation(): void }) {
  event.preventDefault();
  event.stopPropagation();
}

// Wrap direct text nodes in <span> because CSS text-box does not inherit into anonymous flex items.
function wrapButtonText(children: ReactNode): ReactNode {
  return Children.map(children, (child) =>
    typeof child === 'string' || typeof child === 'number' ? <span>{child}</span> : child,
  );
}

export function Button({
  variant = 'solid-fill',
  size = 'md',
  type = 'button',
  className,
  children,
  'aria-disabled': ariaDisabled,
  onClick,
  onClickCapture,
  ...props
}: ButtonProps) {
  const inert = isAriaDisabled(ariaDisabled);
  return (
    <button
      {...props}
      type={type}
      aria-disabled={ariaDisabled}
      onClick={inert ? undefined : onClick}
      onClickCapture={inert ? preventActivation : onClickCapture}
      className={buttonClasses(variant, size, className)}
      data-type={variant}
      data-size={size}
    >
      {wrapButtonText(children)}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = 'solid-fill',
  size = 'md',
  className,
  children,
  'aria-disabled': ariaDisabled,
  role,
  tabIndex,
  onClick,
  onClickCapture,
  ...props
}: ComponentProps<'a'> & Appearance & { href: string }) {
  const disabled = isAriaDisabled(ariaDisabled);
  return (
    <a
      {...props}
      href={disabled ? undefined : href}
      role={disabled ? 'link' : role}
      // Without href the link would leave the tab order, which DADS asks to keep.
      tabIndex={disabled ? (tabIndex ?? 0) : tabIndex}
      aria-disabled={ariaDisabled}
      onClick={disabled ? undefined : onClick}
      onClickCapture={disabled ? undefined : onClickCapture}
      className={buttonClasses(variant, size, className)}
      data-type={variant}
      data-size={size}
    >
      {wrapButtonText(children)}
    </a>
  );
}
