import { cn } from 'cn';
import type { ComponentProps } from 'react';
import './dads-theme.css';

const styles = {
  root: [
    'dads-card',
    'relative z-0 flex flex-col box-border w-full min-w-0 max-w-100 rounded-[calc(2_*_var(--dads-radius-md))]',
    'border border-solid border-dads-gray-420 bg-dads-white',
    'text-dads-gray-800 font-normal text-base font-dads',
    'leading-[1.7] tracking-[0.02em] wrap-anywhere',
  ].join(' '),
  link: [
    'dads-card__link',
    '[&:any-link]:block',
    '[&:any-link]:rounded-[calc(2_*_var(--dads-radius-md)_-_1px)_calc(2_*_var(--dads-radius-md)_-_1px)_0_0]',
    '[&:any-link]:pb-4 [&:any-link]:text-inherit [&:any-link]:[text-decoration:inherit]',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
  ].join(' '),
  image: [
    'dads-card__image',
    'block w-full h-auto rounded-[calc(2_*_var(--dads-radius-md)_-_1px)_calc(2_*_var(--dads-radius-md)_-_1px)_0_0]',
  ].join(' '),
  title: [
    'dads-card__title',
    'mt-4 mb-0 mx-6 block text-dads-gray-900 font-bold text-xl leading-normal',
    'tracking-[0.02em]',
    String.raw`[.dads-card\_\_link_&]:underline [.dads-card\_\_link_&]:decoration-1`,
    String.raw`[.dads-card\_\_link_&]:underline-offset-3`,
    String.raw`[@media(hover:hover)]:[.dads-card\_\_link:hover_&]:decoration-3`,
  ].join(' '),
  content: 'dads-card__content grow grid grid-rows-[1fr_auto] gap-8 pt-0 pb-4 px-6 [&>*]:min-w-0',
  footer: 'dads-card__footer m-0 flex flex-wrap gap-4 items-center justify-end p-0 list-none',
};

export function Card({ className = '', ...props }: ComponentProps<'article'>) {
  return <article className={cn(styles.root, className)} {...props} />;
}

export function CardLink({ className = '', ...props }: ComponentProps<'a'> & { href: string }) {
  return <a className={cn(styles.link, className)} {...props} />;
}

export function CardImage({ className = '', ...props }: ComponentProps<'img'> & { alt: string }) {
  return <img className={cn(styles.image, className)} {...props} />;
}

export function CardTitle({ level: Title = 'h2', className = '', ...props }: ComponentProps<'h2'> & { level?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6' }) {
  return <Title className={cn(styles.title, className)} {...props} />;
}

export function CardContent({ className = '', ...props }: ComponentProps<'div'>) {
  return <div className={cn(styles.content, className)} {...props} />;
}

export function CardFooter({ className = '', ...props }: ComponentProps<'footer'>) {
  return <footer className={cn(styles.footer, className)} {...props} />;
}
