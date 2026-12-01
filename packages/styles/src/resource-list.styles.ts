import { cn } from 'cn';

export function resourceClasses(variant: 'list' | 'frame', whole: boolean, className?: string) {
  return cn(
    styles.root,
    variant === 'list'
      ? cn(
          'border-transparent border-b-dads-gray-420',
          'has-disabled:border-b-dads-gray-300 checked-enabled:border-b-dads-gray-500',
        )
      : cn(
          'rounded-2xl border-dads-gray-420',
          'has-disabled:border-dads-gray-300 checked-enabled:border-dads-gray-500',
        ),
    whole && 'has-disabled:bg-dads-gray-50 has-disabled:text-dads-gray-420',
    className,
  );
}

export const styles = {
  root: cn(
    'dads-resource-list',
    'flex items-center',
    'border bg-dads-white font-dads text-dads-gray-800',
    'wrap-anywhere',
    'checked-enabled:bg-dads-key-50',
  ),
  body: cn(
    'dads-resource-list__body',
    'relative z-0 flex min-w-0 grow items-center gap-4 rounded-[inherit] -outline-offset-1',
    'p-4',
    '[&:any-link]:text-inherit [&:any-link]:no-underline',
    'not-last:rounded-e-none',
    'hover:[&:any-link]:bg-dads-gray-50 hover:[&:any-link]:[outline:0.125rem_solid_var(--color-neutral-black)]',
    'hover:[.dads-resource-list[data-interaction=whole]_&:has(:enabled):not(:focus-visible)]:[outline:0.125rem_solid_var(--color-neutral-black)]',
    'hover:[.dads-resource-list[data-interaction=whole]_&:has(:enabled):not(:focus-visible)]:bg-dads-gray-50',
    'any-link-focus:[outline:0.25rem_solid_var(--color-neutral-black)]',
    'any-link-focus:outline-offset-2',
    'any-link-focus:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    '*:shrink-0',
  ),
  details: 'dads-resource-list__details flex flex-1 flex-wrap items-center min-w-0 gap-y-1 gap-x-4',
  contents: cn(
    'dads-resource-list__contents',
    'flex min-w-0 flex-[1_1_12rem] flex-col gap-1 text-base leading-[1.3] font-normal tracking-normal',
    '*:max-w-full',
  ),
  label: 'dads-resource-list__label [order:-1] [&>*]:m-0',
  title: cn(
    'dads-resource-list__title',
    'm-0 text-xl/normal font-bold tracking-[0.02em] text-dads-gray-900',
    '[.dads-resource-list[data-interaction=whole]:has(:disabled)_&]:text-inherit',
    String.raw`[.dads-resource-list\_\_body:any-link_&]:text-dads-blue-1000`,
    String.raw`[.dads-resource-list\_\_body:any-link_&]:underline`,
    String.raw`[.dads-resource-list\_\_body:any-link_&]:decoration-1`,
    String.raw`[.dads-resource-list\_\_body:any-link_&]:underline-offset-3`,
    '[&_a]:text-dads-blue-1000 [&_a]:underline [&_a]:decoration-1',
    '[&_a]:isolate [&_a]:-my-2 [&_a]:block [&_a]:pt-2 [&_a]:underline-offset-3',
    '[&_a]:pb-2',
    '[&_label]:isolate [&_label]:-my-2 [&_label]:block [&_label]:py-2',
    '[.dads-resource-list[data-interaction=whole]_&_label::before]:absolute',
    '[.dads-resource-list[data-interaction=whole]_&_label::before]:inset-0',
    '[.dads-resource-list[data-interaction=whole]_&_label::before]:z-1',
    '[.dads-resource-list[data-interaction=whole]_&_label::before]:rounded-[inherit]',
    `[.dads-resource-list[data-interaction=whole]_&_label::before]:content-empty`,
    String.raw`[@media(hover:hover)]:[.dads-resource-list\_\_body:any-link:hover_&]:text-dads-blue-900`,
    String.raw`[@media(hover:hover)]:[.dads-resource-list\_\_body:any-link:hover_&]:decoration-3`,
    '[@media(hover:hover)]:[&_a:hover]:text-dads-blue-900 [@media(hover:hover)]:[&_a:hover]:decoration-3',
    String.raw`[.dads-resource-list\_\_body:any-link:active_&]:text-dads-orange-800`,
    String.raw`[.dads-resource-list\_\_body:any-link:active_&]:decoration-1`,
    '[&_a:active]:text-dads-orange-800 [&_a:active]:decoration-1',
    'child-anchor-focus:my-0',
    'child-anchor-focus:[outline:0.25rem_solid_var(--color-neutral-black)]',
    'child-anchor-focus:rounded-[calc(var(--dads-radius-md)*0.5)] child-anchor-focus:outline-offset-2',
    'child-anchor-focus:bg-dads-yellow-300 child-anchor-focus:py-0',
    'child-anchor-focus:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
  ),
  support: cn(
    'dads-resource-list__support',
    '[.dads-resource-list:has(:disabled)_&]:text-dads-gray-600',
    '*:m-0',
  ),
  sub: cn(
    'dads-resource-list__sub',
    '[.dads-resource-list:has(:disabled)_&]:text-dads-gray-600',
    'max-w-full text-base leading-[1.3] font-normal tracking-normal',
    '*:m-0',
  ),
  action: cn('dads-resource-list__action', 'shrink-0 self-stretch rounded-e-[inherit]'),
  actionButton: cn(
    'dads-resource-list__action-button',
    'flex h-full w-11 items-center justify-center rounded-[inherit] border-0 bg-transparent p-0',
    'text-inherit',
    'enabled-hover:bg-dads-gray-50 enabled-hover:[outline:0.125rem_solid_var(--color-neutral-black)] enabled-hover:-outline-offset-1',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:-outline-offset-3',
    'focus-visible:bg-dads-yellow-300 focus-visible:shadow-none',
  ),
  items: 'dads-resource-list__items grid gap-y-4 m-0 p-0 list-none',
  control: cn(
    'dads-resource-list__control',
    'm-0 size-6 [accent-color:var(--color-key-900)]',
    'focus-visible:[outline:4px_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:[box-shadow:0_0_0_2px_var(--color-primitive-yellow-300)]',
  ),
};

export const parts = {
  label: 'flex self-stretch items-center -my-4 -ms-4 py-4 ps-4',
};
