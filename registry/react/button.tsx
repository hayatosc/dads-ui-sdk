import { cn } from 'cn';
import type { ComponentProps } from 'react';
import './dads-theme.css';

const base = [
  'dads-button box-border flex w-fit max-w-full items-center justify-center gap-x-1',
  'font-dads font-bold tracking-[0.02em] underline-offset-3',
  'focus-visible:outline-4 focus-visible:outline-solid focus-visible:outline-dads-black focus-visible:outline-offset-2',
  'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
  'disabled:cursor-default aria-disabled:cursor-default',
  String.raw`[&_.dads-button\_\_icon]:shrink-0`,
].join(' ');

const variants = {
  'solid-fill': [
    'border-4 border-double border-transparent bg-dads-key-900 text-dads-white no-underline',
    'hover:bg-dads-key-1000 hover:underline hover:decoration-1 active:bg-dads-key-1200 active:underline',
    '[&:is(:disabled,[aria-disabled=true])]:bg-dads-gray-300 [&:is(:disabled,[aria-disabled=true])]:text-dads-gray-50',
    '[&:is(:disabled,[aria-disabled=true])]:no-underline forced-colors:[&:is(:disabled,[aria-disabled=true])]:border-[GrayText] forced-colors:[&:is(:disabled,[aria-disabled=true])]:text-[GrayText]',
  ].join(' '),
  outline: [
    'border border-solid border-current bg-dads-white text-dads-key-900 no-underline',
    'hover:bg-dads-key-200 hover:text-dads-key-1000 hover:underline hover:decoration-1',
    'active:bg-dads-key-300 active:text-dads-key-1200 active:underline',
    '[&:is(:disabled,[aria-disabled=true])]:bg-dads-white [&:is(:disabled,[aria-disabled=true])]:text-dads-gray-300',
    '[&:is(:disabled,[aria-disabled=true])]:no-underline forced-colors:[&:is(:disabled,[aria-disabled=true])]:border-[GrayText] forced-colors:[&:is(:disabled,[aria-disabled=true])]:text-[GrayText]',
  ].join(' '),
  text: [
    'border-none bg-transparent text-dads-key-900 underline decoration-1',
    'hover:bg-dads-key-50 hover:text-dads-key-1000 hover:decoration-3',
    'active:bg-dads-key-100 active:text-dads-key-1200 focus-visible:bg-dads-yellow-300',
    '[&:is(:disabled,[aria-disabled=true])]:bg-transparent [&:is(:disabled,[aria-disabled=true])]:text-dads-gray-300',
    '[&:is(:disabled,[aria-disabled=true])]:[text-decoration-thickness:revert] forced-colors:[&:is(:disabled,[aria-disabled=true])]:text-[GrayText]',
  ].join(' '),
};

const smallTarget = "relative after:absolute after:inset-0 after:m-auto after:h-11 after:content-['']";
const sizes = {
  lg: 'min-h-14 min-w-34 rounded-lg px-4 py-3 text-base/none',
  md: 'min-h-12 min-w-24 rounded-lg px-4 py-2 text-base/none',
  sm: `${smallTarget} min-h-9 min-w-20 rounded-md px-3 py-0.5 text-base/none`,
  xs: `${smallTarget} min-h-7 min-w-18 rounded-sm px-2 py-0.5 text-sm/none`,
};

type Appearance = { variant?: keyof typeof variants; size?: keyof typeof sizes };

export function buttonClasses(variant: keyof typeof variants, size: keyof typeof sizes, className = '') {
  return cn(base, variants[variant], sizes[size], className);
}

export type ButtonProps = ComponentProps<'button'> & Appearance;

export function Button({ variant = 'solid-fill', size = 'md', type = 'button', className, disabled, 'aria-disabled': ariaDisabled, ...props }: ButtonProps) {
  return <button {...props} type={type} disabled={disabled || ariaDisabled === true || ariaDisabled === 'true'} className={buttonClasses(variant, size, className)} data-type={variant} data-size={size} />;
}

export function ButtonLink({ href, variant = 'solid-fill', size = 'md', className, 'aria-disabled': ariaDisabled, role, onClick, onClickCapture, ...props }: ComponentProps<'a'> & Appearance & { href: string }) {
  const disabled = ariaDisabled === true || ariaDisabled === 'true';
  return <a {...props} href={disabled ? undefined : href} role={disabled ? 'link' : role} aria-disabled={ariaDisabled}
    onClick={disabled ? undefined : onClick} onClickCapture={disabled ? undefined : onClickCapture}
    className={buttonClasses(variant, size, className)} data-type={variant} data-size={size} />;
}
