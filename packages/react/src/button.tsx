import type { ComponentProps } from 'react';
import { type Appearance, buttonClasses } from '@dads-ui/styles/button';
export { buttonClasses } from '@dads-ui/styles/button';
import '@dads-ui/styles/theme.css';

export type ButtonProps = ComponentProps<'button'> & Appearance;

export function Button({
  variant = 'solid-fill',
  size = 'md',
  type = 'button',
  className,
  disabled,
  'aria-disabled': ariaDisabled,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || ariaDisabled === true || ariaDisabled === 'true'}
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
  onClick,
  onClickCapture,
  ...props
}: ComponentProps<'a'> & Appearance & { href: string }) {
  const disabled = ariaDisabled === true || ariaDisabled === 'true';
  return (
    <a
      {...props}
      href={disabled ? undefined : href}
      role={disabled ? 'link' : role}
      aria-disabled={ariaDisabled}
      onClick={disabled ? undefined : onClick}
      onClickCapture={disabled ? undefined : onClickCapture}
      className={buttonClasses(variant, size, className)}
      data-type={variant}
      data-size={size}
    />
  );
}
