import { isAriaDisabled } from '@dads-ui/core/aria-disabled';
import type { ComponentProps } from 'react';
import { type Appearance, buttonClasses } from '@dads-ui/styles/button';
export { buttonClasses } from '@dads-ui/styles/button';
import '@dads-ui/styles/theme.css';

export type ButtonProps = ComponentProps<'button'> & Appearance;

// DADS keeps an aria-disabled control in the tab order, so cancel its activation instead.
function preventActivation(event: { preventDefault(): void; stopPropagation(): void }) {
  event.preventDefault();
  event.stopPropagation();
}

export function Button({
  variant = 'solid-fill',
  size = 'md',
  type = 'button',
  className,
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
    />
  );
}

export function ButtonLink({
  href,
  variant = 'solid-fill',
  size = 'md',
  className,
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
    />
  );
}
