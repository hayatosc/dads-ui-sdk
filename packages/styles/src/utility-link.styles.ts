export const styles = {
  root: [
    'dads-utility-link',
    '[&:any-link]:block [&:any-link]:w-fit [&:any-link]:[min-block-size:1.5rem] [&:any-link]:font-normal',
    '[&:any-link]:text-base [&:any-link]:leading-[1.3] [&:any-link]:font-dads',
    '[&:any-link]:tracking-normal [&:any-link]:no-underline [&:any-link]:text-pretty',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:rounded-sm focus-visible:bg-dads-yellow-300',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
  ].join(' '),
  leadIcon: [
    'dads-utility-link__lead-icon',
    'inline-block size-4 [vertical-align:-0.15em] text-dads-gray-900',
  ].join(' '),
  label: [
    'dads-utility-link__label',
    'text-dads-gray-800 underline decoration-1 underline-offset-3',
    '[.dads-utility-link:visited_&]:text-dads-gray-800',
    '[@media(hover:hover)]:[.dads-utility-link:hover_&]:text-dads-gray-800',
    '[@media(hover:hover)]:[.dads-utility-link:hover_&]:decoration-3',
    '[.dads-utility-link:active_&]:text-dads-gray-800',
    '[.dads-utility-link:active_&]:decoration-1',
  ].join(' '),
  tailIcon: [
    'dads-utility-link__tail-icon',
    'inline-block size-4 [vertical-align:-0.15em] text-dads-gray-900',
  ].join(' '),
};
