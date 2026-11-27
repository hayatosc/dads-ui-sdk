export const styles = {
  summary: [
    'dads-disclosure__summary',
    'flex items-baseline justify-start gap-2 w-fit cursor-default list-none',
    'hover:underline hover:underline-offset-3',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:rounded-sm focus-visible:bg-dads-yellow-300',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    `[&::marker]:content-['']`,
    '[&::-webkit-details-marker]:hidden',
  ].join(' '),
  icon: [
    'dads-disclosure__icon',
    'relative top-1.5 -mt-1.5 mb-1.5 shrink-0 text-dads-key-1000',
    'forced-colors:text-inherit',
    '[.dads-disclosure[open]>summary>&]:[rotate:180deg]',
  ].join(' '),
  iconCircle: String.raw`dads-disclosure__icon-circle [@media(hover:hover)]:[.dads-disclosure\_\_summary:hover_&]:fill-[Canvas]`,
  iconTriangle: String.raw`dads-disclosure__icon-triangle [@media(hover:hover)]:[.dads-disclosure\_\_summary:hover_&]:fill-current`,
  content: 'dads-disclosure__content pl-8 mt-6 mb-0 mx-0',
  backLink: [
    'dads-disclosure__back-link',
    '[&:any-link]:flex [&:any-link]:items-start [&:any-link]:gap-1.5 [&:any-link]:w-fit',
    '[&:any-link]:text-dads-blue-1000 [&:any-link]:underline',
    '[&:any-link]:decoration-1 [&:any-link]:underline-offset-3',
    '[&:any-link]:[text-spacing-trim:trim-start]',
    'hover:text-dads-blue-900 hover:decoration-3',
    'active:text-dads-orange-800 active:decoration-1',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:rounded-sm focus-visible:bg-dads-yellow-300',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
  ].join(' '),
  backLinkIcon: 'dads-disclosure__back-link-icon mt-[calc((1lh_-_1.5rem)_/_2)] shrink-0',
};

export const parts = {
  root: 'dads-disclosure',
};
