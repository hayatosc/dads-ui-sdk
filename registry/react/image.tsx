import { cn } from 'cn';
import type { ComponentProps } from 'react';
import './dads-theme.css';

const styles = {
  root: 'dads-image m-0 w-fit data-full-width:w-full',
  imageArea: [
    'dads-image__image-area',
    '[.dads-image[data-full-width]_&_img]:w-full',
    'block',
    'data-bordered:[outline:1px_solid_var(--color-neutral-solid-gray-420)] data-bordered:-outline-offset-1',
    '[&:any-link]:[outline:1px_solid_var(--color-primitive-blue-900)] [&:any-link]:-outline-offset-1',
    '[@media(hover:hover)]:[&:any-link:hover]:[outline-width:4px]',
    '[@media(hover:hover)]:[&:any-link:hover]:-outline-offset-4',
    '[&:any-link:focus-visible]:[outline:0.25rem_solid_var(--color-neutral-black)]',
    '[&:any-link:focus-visible]:outline-offset-2',
    '[&:any-link:focus-visible]:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    '[&_img]:block [&_img]:max-w-full [&_img]:h-auto',
  ].join(' '),
  caption: [
    'dads-image__caption',
    'mt-2 mb-10 mx-0 [contain:inline-size] py-2 px-6 text-dads-gray-700',
    'font-dads font-normal text-base leading-[1.7] tracking-[0.02em]',
    'data-[style=dashed]:border data-[style=dashed]:border-dashed',
    'data-[style=dashed]:border-dads-gray-700',
    'data-[style=solid]:border data-[style=solid]:border-solid',
    'data-[style=solid]:border-dads-gray-420',
  ].join(' '),
};

export function Image({ fullWidth, className = '', ...props }: ComponentProps<'figure'> & { fullWidth?: boolean }) {
  return <figure className={cn(styles.root, className)} data-full-width={fullWidth ? '' : undefined} {...props} />;
}

export function ImageArea({ bordered = true, className = '', ...props }: ComponentProps<'div'> & { bordered?: boolean }) {
  return <div className={cn(styles.imageArea, className)} data-bordered={bordered ? '' : undefined} {...props} />;
}

export function ImageAreaLink({ className = '', ...props }: ComponentProps<'a'> & { href: string }) {
  return <a className={cn(styles.imageArea, className)} {...props} />;
}

export function ImageCaption({ captionStyle = 'dashed', className = '', ...props }: ComponentProps<'figcaption'> & { captionStyle?: 'solid' | 'dashed' | 'none' }) {
  return <figcaption className={cn(styles.caption, className)} data-style={captionStyle} {...props} />;
}
